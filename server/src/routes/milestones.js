import { Router } from 'express';
import { db } from '../db.js';

export const milestonesRouter = Router();

milestonesRouter.get('/', (req, res) => {
  const milestones = db
    .prepare('SELECT * FROM milestones ORDER BY delivery_date ASC, name COLLATE NOCASE')
    .all();
  res.json(milestones);
});

milestonesRouter.post('/', (req, res) => {
  const { name, delivery_date } = req.body ?? {};
  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'name is required' });
  }
  if (!delivery_date || !/^\d{4}-\d{2}-\d{2}$/.test(delivery_date)) {
    return res.status(400).json({ error: 'delivery_date is required and must be YYYY-MM-DD' });
  }

  const result = db
    .prepare('INSERT INTO milestones (name, delivery_date) VALUES (?, ?)')
    .run(name.trim(), delivery_date);

  const milestone = db.prepare('SELECT * FROM milestones WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(milestone);
});

milestonesRouter.put('/:id', (req, res) => {
  const { id } = req.params;
  const existing = db.prepare('SELECT * FROM milestones WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'not found' });

  const { name, delivery_date } = req.body ?? {};
  if (delivery_date !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(delivery_date)) {
    return res.status(400).json({ error: 'delivery_date must be YYYY-MM-DD' });
  }

  db.prepare('UPDATE milestones SET name = ?, delivery_date = ? WHERE id = ?').run(
    name?.trim() || existing.name,
    delivery_date || existing.delivery_date,
    id
  );

  const updated = db.prepare('SELECT * FROM milestones WHERE id = ?').get(id);
  res.json(updated);
});

milestonesRouter.delete('/:id', (req, res) => {
  const { id } = req.params;
  const existing = db.prepare('SELECT * FROM milestones WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'not found' });

  // Backlog items on this milestone fall back to unscheduled (ON DELETE SET NULL).
  db.prepare('DELETE FROM milestones WHERE id = ?').run(id);
  res.status(204).end();
});
