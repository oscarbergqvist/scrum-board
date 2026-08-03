import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import './db.js';
import { teamMembersRouter } from './routes/teamMembers.js';
import { backlogItemsRouter } from './routes/backlogItems.js';
import { milestonesRouter } from './routes/milestones.js';
import { tagsRouter } from './routes/tags.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 4000;

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/team-members', teamMembersRouter);
app.use('/api/backlog-items', backlogItemsRouter);
app.use('/api/milestones', milestonesRouter);
app.use('/api/tags', tagsRouter);

// In production, the client is built to client/dist and served from here so
// the whole app is a single process the team can reach on the LAN.
const clientDist = path.join(__dirname, '..', '..', 'client', 'dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

app.listen(PORT, '0.0.0.0', () => {
  const lanAddresses = Object.values(os.networkInterfaces())
    .flat()
    .filter((iface) => iface && iface.family === 'IPv4' && !iface.internal)
    .map((iface) => iface.address);

  console.log(`Scrum board server listening on port ${PORT}`);
  console.log(`  Local:   http://localhost:${PORT}`);
  for (const addr of lanAddresses) {
    console.log(`  Network: http://${addr}:${PORT}`);
  }
});
