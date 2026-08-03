import { Router } from 'express';
import { db } from '../db.js';
import { nextColor } from '../colors.js';

export const teamMembersRouter = Router();

teamMembersRouter.get('/', (req, res) => {
  const members = db
    .prepare('SELECT * FROM team_members ORDER BY name COLLATE NOCASE')
    .all();
  res.json(members);
});

teamMembersRouter.post('/', (req, res) => {
  const { name, email, color } = req.body ?? {};
  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'name is required' });
  }

  const count = db.prepare('SELECT COUNT(*) AS n FROM team_members').get().n;
  const assignedColor = color || nextColor(count);

  const result = db
    .prepare('INSERT INTO team_members (name, email, color) VALUES (?, ?, ?)')
    .run(name.trim(), email?.trim() || null, assignedColor);

  const member = db
    .prepare('SELECT * FROM team_members WHERE id = ?')
    .get(result.lastInsertRowid);

  res.status(201).json(member);
});

teamMembersRouter.put('/:id', (req, res) => {
  const { id } = req.params;
  const existing = db.prepare('SELECT * FROM team_members WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'not found' });

  const { name, email, color } = req.body ?? {};
  db.prepare('UPDATE team_members SET name = ?, email = ?, color = ? WHERE id = ?').run(
    name?.trim() || existing.name,
    email !== undefined ? email?.trim() || null : existing.email,
    color || existing.color,
    id
  );

  const updated = db.prepare('SELECT * FROM team_members WHERE id = ?').get(id);
  res.json(updated);
});

teamMembersRouter.delete('/:id', (req, res) => {
  const { id } = req.params;
  const existing = db.prepare('SELECT * FROM team_members WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'not found' });

  // Backlog items assigned to this member fall back to unassigned (ON DELETE SET NULL).
  db.prepare('DELETE FROM team_members WHERE id = ?').run(id);
  res.status(204).end();
});
