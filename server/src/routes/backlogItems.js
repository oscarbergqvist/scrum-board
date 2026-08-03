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

function assigneesByItem(itemIds) {
  const map = new Map();
  if (itemIds.length === 0) return map;
  const placeholders = itemIds.map(() => '?').join(',');
  const rows = db
    .prepare(
      `SELECT backlog_item_id, team_member_id, capacity_percent
       FROM backlog_item_assignees WHERE backlog_item_id IN (${placeholders})`
    )
    .all(...itemIds);
  for (const row of rows) {
    if (!map.has(row.backlog_item_id)) map.set(row.backlog_item_id, []);
    map.get(row.backlog_item_id).push({
      team_member_id: row.team_member_id,
      capacity_percent: row.capacity_percent,
    });
  }
  return map;
}

function getItemDetail(id) {
  const item = db.prepare('SELECT * FROM backlog_items WHERE id = ?').get(id);
  if (!item) return null;
  const tagRows = db.prepare('SELECT tag_id FROM backlog_item_tags WHERE backlog_item_id = ?').all(id);
  const assigneeRows = db
    .prepare('SELECT team_member_id, capacity_percent FROM backlog_item_assignees WHERE backlog_item_id = ?')
    .all(id);
  return {
    ...item,
    tag_ids: tagRows.map((r) => r.tag_id),
    assignees: assigneeRows,
  };
}

function replaceTags(itemId, tagIds) {
  db.prepare('DELETE FROM backlog_item_tags WHERE backlog_item_id = ?').run(itemId);
  const insert = db.prepare('INSERT INTO backlog_item_tags (backlog_item_id, tag_id) VALUES (?, ?)');
  for (const tagId of tagIds) {
    insert.run(itemId, tagId);
  }
}

// Capacity only means anything while an item is in progress; for any other
// status it's silently dropped rather than left stale on the record.
function normalizeAssignees(assignees, itemStatus) {
  if (!Array.isArray(assignees)) return [];
  const seen = new Set();
  const normalized = [];
  for (const a of assignees) {
    const teamMemberId = Number(a?.team_member_id);
    if (!teamMemberId) {
      throw new Error('each assignee requires a team_member_id');
    }
    if (seen.has(teamMemberId)) continue;
    seen.add(teamMemberId);

    let capacity = null;
    if (itemStatus === 'in_progress' && a.capacity_percent !== undefined && a.capacity_percent !== null) {
      capacity = Number(a.capacity_percent);
      if (!Number.isInteger(capacity) || capacity < 0 || capacity > 100) {
        throw new Error('capacity_percent must be an integer between 0 and 100');
      }
    }
    normalized.push({ team_member_id: teamMemberId, capacity_percent: capacity });
  }
  return normalized;
}

function replaceAssignees(itemId, assignees) {
  db.prepare('DELETE FROM backlog_item_assignees WHERE backlog_item_id = ?').run(itemId);
  const insert = db.prepare(
    'INSERT INTO backlog_item_assignees (backlog_item_id, team_member_id, capacity_percent) VALUES (?, ?, ?)'
  );
  for (const a of assignees) {
    insert.run(itemId, a.team_member_id, a.capacity_percent);
  }
}

backlogItemsRouter.get('/', (req, res) => {
  const items = db
    .prepare('SELECT * FROM backlog_items ORDER BY position ASC, created_at ASC')
    .all();
  const ids = items.map((i) => i.id);
  const tagMap = tagIdsByItem(ids);
  const assigneeMap = assigneesByItem(ids);
  res.json(
    items.map((item) => ({
      ...item,
      tag_ids: tagMap.get(item.id) ?? [],
      assignees: assigneeMap.get(item.id) ?? [],
    }))
  );
});

backlogItemsRouter.post('/', (req, res) => {
  const { title, description, status, milestone_id, tag_ids, assignees } = req.body ?? {};
  if (!title || !title.trim()) {
    return res.status(400).json({ error: 'title is required' });
  }
  const itemStatus = VALID_STATUSES.has(status) ? status : 'backlog';

  let transactionOpen = false;
  try {
    const normalizedAssignees = normalizeAssignees(assignees, itemStatus);

    db.exec('BEGIN');
    transactionOpen = true;

    const maxPosition = db
      .prepare('SELECT COALESCE(MAX(position), -1) AS max FROM backlog_items WHERE status = ?')
      .get(itemStatus).max;

    const result = db
      .prepare(
        `INSERT INTO backlog_items (title, description, status, milestone_id, position)
         VALUES (?, ?, ?, ?, ?)`
      )
      .run(
        title.trim(),
        description?.trim() || null,
        itemStatus,
        milestone_id || null,
        maxPosition + 1
      );

    if (Array.isArray(tag_ids) && tag_ids.length > 0) {
      replaceTags(result.lastInsertRowid, tag_ids);
    }
    if (normalizedAssignees.length > 0) {
      replaceAssignees(result.lastInsertRowid, normalizedAssignees);
    }

    db.exec('COMMIT');
    res.status(201).json(getItemDetail(result.lastInsertRowid));
  } catch (err) {
    if (transactionOpen) db.exec('ROLLBACK');
    res.status(400).json({ error: err.message });
  }
});

backlogItemsRouter.put('/:id', (req, res) => {
  const { id } = req.params;
  const existing = db.prepare('SELECT * FROM backlog_items WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'not found' });

  const { title, description, status, milestone_id, position, tag_ids, assignees } = req.body ?? {};
  const itemStatus = status !== undefined
    ? (VALID_STATUSES.has(status) ? status : existing.status)
    : existing.status;

  let transactionOpen = false;
  try {
    const normalizedAssignees =
      assignees !== undefined ? normalizeAssignees(assignees, itemStatus) : undefined;

    db.exec('BEGIN');
    transactionOpen = true;

    db.prepare(
      `UPDATE backlog_items
       SET title = ?, description = ?, status = ?, milestone_id = ?, position = ?, updated_at = datetime('now')
       WHERE id = ?`
    ).run(
      title !== undefined ? title.trim() : existing.title,
      description !== undefined ? (description?.trim() || null) : existing.description,
      itemStatus,
      milestone_id !== undefined ? (milestone_id || null) : existing.milestone_id,
      position !== undefined ? position : existing.position,
      id
    );

    if (tag_ids !== undefined) {
      replaceTags(id, Array.isArray(tag_ids) ? tag_ids : []);
    }

    if (normalizedAssignees !== undefined) {
      replaceAssignees(id, normalizedAssignees);
    } else if (itemStatus !== 'in_progress') {
      // Status moved off in-progress without touching assignees: capacity no
      // longer applies, so clear it rather than leave stale percentages.
      db.prepare('UPDATE backlog_item_assignees SET capacity_percent = NULL WHERE backlog_item_id = ?').run(id);
    }

    db.exec('COMMIT');
    res.json(getItemDetail(id));
  } catch (err) {
    if (transactionOpen) db.exec('ROLLBACK');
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
