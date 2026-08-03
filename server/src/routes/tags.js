import { Router } from 'express';
import { db } from '../db.js';

export const tagsRouter = Router();

tagsRouter.get('/', (req, res) => {
  const tags = db.prepare('SELECT * FROM tags ORDER BY name COLLATE NOCASE').all();
  res.json(tags);
});

// Idempotent: creating a tag that already exists (case-insensitive) returns
// the existing row instead of erroring, since the UI creates tags inline
// while typing.
tagsRouter.post('/', (req, res) => {
  const { name } = req.body ?? {};
  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'name is required' });
  }
  const trimmed = name.trim();

  const existing = db
    .prepare('SELECT * FROM tags WHERE name = ? COLLATE NOCASE')
    .get(trimmed);
  if (existing) {
    return res.status(200).json(existing);
  }

  try {
    const result = db.prepare('INSERT INTO tags (name) VALUES (?)').run(trimmed);
    const tag = db.prepare('SELECT * FROM tags WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(tag);
  } catch (err) {
    // Another request created the same tag between our check and insert.
    const raceExisting = db
      .prepare('SELECT * FROM tags WHERE name = ? COLLATE NOCASE')
      .get(trimmed);
    if (raceExisting) return res.status(200).json(raceExisting);
    throw err;
  }
});

tagsRouter.delete('/:id', (req, res) => {
  const { id } = req.params;
  const existing = db.prepare('SELECT * FROM tags WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'not found' });

  // Item associations are removed via ON DELETE CASCADE.
  db.prepare('DELETE FROM tags WHERE id = ?').run(id);
  res.status(204).end();
});
