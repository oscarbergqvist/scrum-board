import { Router } from 'express';
import { db } from '../db.js';

export const backlogItemsRouter = Router();

const VALID_STATUSES = new Set(['backlog', 'todo', 'in_progress', 'done']);

backlogItemsRouter.get('/', (req, res) => {
  const items = db
    .prepare('SELECT * FROM backlog_items ORDER BY position ASC, created_at ASC')
    .all();
  res.json(items);
});

backlogItemsRouter.post('/', (req, res) => {
  const { title, description, status, assignee_id } = req.body ?? {};
  if (!title || !title.trim()) {
    return res.status(400).json({ error: 'title is required' });
  }
  const itemStatus = VALID_STATUSES.has(status) ? status : 'backlog';

  const maxPosition = db
    .prepare('SELECT COALESCE(MAX(position), -1) AS max FROM backlog_items WHERE status = ?')
    .get(itemStatus).max;

  const result = db
    .prepare(
      `INSERT INTO backlog_items (title, description, status, assignee_id, position)
       VALUES (?, ?, ?, ?, ?)`
    )
    .run(
      title.trim(),
      description?.trim() || null,
      itemStatus,
      assignee_id || null,
      maxPosition + 1
    );

  const item = db.prepare('SELECT * FROM backlog_items WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(item);
});

backlogItemsRouter.put('/:id', (req, res) => {
  const { id } = req.params;
  const existing = db.prepare('SELECT * FROM backlog_items WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'not found' });

  const { title, description, status, assignee_id, position } = req.body ?? {};
  const itemStatus = status !== undefined
    ? (VALID_STATUSES.has(status) ? status : existing.status)
    : existing.status;

  db.prepare(
    `UPDATE backlog_items
     SET title = ?, description = ?, status = ?, assignee_id = ?, position = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    title !== undefined ? title.trim() : existing.title,
    description !== undefined ? (description?.trim() || null) : existing.description,
    itemStatus,
    assignee_id !== undefined ? (assignee_id || null) : existing.assignee_id,
    position !== undefined ? position : existing.position,
    id
  );

  const updated = db.prepare('SELECT * FROM backlog_items WHERE id = ?').get(id);
  res.json(updated);
});

backlogItemsRouter.delete('/:id', (req, res) => {
  const { id } = req.params;
  const existing = db.prepare('SELECT * FROM backlog_items WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'not found' });

  db.prepare('DELETE FROM backlog_items WHERE id = ?').run(id);
  res.status(204).end();
});
