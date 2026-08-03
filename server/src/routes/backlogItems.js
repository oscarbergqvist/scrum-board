import { Router } from 'express';
import { db } from '../db.js';

export const backlogItemsRouter = Router();

const VALID_STATUSES = new Set(['backlog', 'todo', 'in_progress', 'done']);

function tagIdsByItem(itemIds) {
  const map = new Map();
  if (itemIds.length === 0) return map;
  const placeholders = itemIds.map(() => '?').join(',');
  const rows = db
    .prepare(`SELECT backlog_item_id, tag_id FROM backlog_item_tags WHERE backlog_item_id IN (${placeholders})`)
    .all(...itemIds);
  for (const row of rows) {
    if (!map.has(row.backlog_item_id)) map.set(row.backlog_item_id, []);
    map.get(row.backlog_item_id).push(row.tag_id);
  }
  return map;
}

function getItemWithTags(id) {
  const item = db.prepare('SELECT * FROM backlog_items WHERE id = ?').get(id);
  if (!item) return null;
  const tagRows = db.prepare('SELECT tag_id FROM backlog_item_tags WHERE backlog_item_id = ?').all(id);
  return { ...item, tag_ids: tagRows.map((r) => r.tag_id) };
}

function replaceTags(itemId, tagIds) {
  db.prepare('DELETE FROM backlog_item_tags WHERE backlog_item_id = ?').run(itemId);
  const insert = db.prepare('INSERT INTO backlog_item_tags (backlog_item_id, tag_id) VALUES (?, ?)');
  for (const tagId of tagIds) {
    insert.run(itemId, tagId);
  }
}

backlogItemsRouter.get('/', (req, res) => {
  const items = db
    .prepare('SELECT * FROM backlog_items ORDER BY position ASC, created_at ASC')
    .all();
  const tagMap = tagIdsByItem(items.map((i) => i.id));
  res.json(items.map((item) => ({ ...item, tag_ids: tagMap.get(item.id) ?? [] })));
});

backlogItemsRouter.post('/', (req, res) => {
  const { title, description, status, assignee_id, milestone_id, tag_ids } = req.body ?? {};
  if (!title || !title.trim()) {
    return res.status(400).json({ error: 'title is required' });
  }
  const itemStatus = VALID_STATUSES.has(status) ? status : 'backlog';

  try {
    db.exec('BEGIN');

    const maxPosition = db
      .prepare('SELECT COALESCE(MAX(position), -1) AS max FROM backlog_items WHERE status = ?')
      .get(itemStatus).max;

    const result = db
      .prepare(
        `INSERT INTO backlog_items (title, description, status, assignee_id, milestone_id, position)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
      .run(
        title.trim(),
        description?.trim() || null,
        itemStatus,
        assignee_id || null,
        milestone_id || null,
        maxPosition + 1
      );

    if (Array.isArray(tag_ids) && tag_ids.length > 0) {
      replaceTags(result.lastInsertRowid, tag_ids);
    }

    db.exec('COMMIT');
    res.status(201).json(getItemWithTags(result.lastInsertRowid));
  } catch (err) {
    db.exec('ROLLBACK');
    res.status(400).json({ error: err.message });
  }
});

backlogItemsRouter.put('/:id', (req, res) => {
  const { id } = req.params;
  const existing = db.prepare('SELECT * FROM backlog_items WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'not found' });

  const { title, description, status, assignee_id, milestone_id, position, tag_ids } = req.body ?? {};
  const itemStatus = status !== undefined
    ? (VALID_STATUSES.has(status) ? status : existing.status)
    : existing.status;

  try {
    db.exec('BEGIN');

    db.prepare(
      `UPDATE backlog_items
       SET title = ?, description = ?, status = ?, assignee_id = ?, milestone_id = ?, position = ?, updated_at = datetime('now')
       WHERE id = ?`
    ).run(
      title !== undefined ? title.trim() : existing.title,
      description !== undefined ? (description?.trim() || null) : existing.description,
      itemStatus,
      assignee_id !== undefined ? (assignee_id || null) : existing.assignee_id,
      milestone_id !== undefined ? (milestone_id || null) : existing.milestone_id,
      position !== undefined ? position : existing.position,
      id
    );

    if (tag_ids !== undefined) {
      replaceTags(id, Array.isArray(tag_ids) ? tag_ids : []);
    }

    db.exec('COMMIT');
    res.json(getItemWithTags(id));
  } catch (err) {
    db.exec('ROLLBACK');
    res.status(400).json({ error: err.message });
  }
});

backlogItemsRouter.delete('/:id', (req, res) => {
  const { id } = req.params;
  const existing = db.prepare('SELECT * FROM backlog_items WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'not found' });

  db.prepare('DELETE FROM backlog_items WHERE id = ?').run(id);
  res.status(204).end();
});
