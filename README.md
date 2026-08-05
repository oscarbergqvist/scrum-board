# Scrum Board

A minimal, self-hosted scrum board for a small team on an intranet. One
machine runs the app; everyone else on the LAN opens it in a browser.

- **Backend**: Node.js + Express + SQLite (via the built-in `node:sqlite`
  module — no native build tools required).
- **Frontend**: React + Vite.
- **Data**: a single `server/data/scrum.db` file. Back it up by copying that
  file.

## Features

- Backlog items with a title, description, status (Backlog/To&nbsp;Do/In&nbsp;Progress/Done),
  milestone, multiple assignees, and tags.
- Multiple assignees per item, each with an optional capacity percentage —
  only meaningful (and only editable) while an item is In Progress.
- **Board** tab: the backlog as a flat list, or grouped by status, assignee,
  milestone, or tag via the "Group by" selector. Each item can be collapsed
  to a compact summary or expanded for full editing; a "Show" toggle
  controls which fields (description/assignees/status/milestone/tags) the
  collapsed summary displays.
- **Dashboard** tab: team capacity — a distribution bar showing how
  in-progress work is spread across items, plus each person's total
  allocated percentage (flagged if over 100%).
- A generic filter bar (status/assignee/milestone/tag) that narrows both
  tabs at once — options within one category are OR'd together, different
  categories are AND'd.
- Team members, milestones, and tags each have their own management modal
  ("Team" / "Milestones" / "Tags" in the header).

## Project layout

```
server/   Express API + SQLite database + migrations
client/   React frontend
```

The API is intentionally "dumb": it stores and returns backlog items, team
members, milestones, and tags as plain records. All grouping/layout logic
lives in the frontend. There are two top-level tabs, registered in
`client/src/lib/tabs.js`:

- **Board** (`client/src/views/BoardView.jsx`) — the flat list, or grouped
  by status/assignee/milestone/tag depending on the "Group by" selector.
- **Dashboard** (`client/src/views/DashboardView.jsx`) — the capacity view.

To add a new way of grouping the Board tab:

1. If it needs new data (e.g. a due date), add a migration in
   `server/src/migrations/` (e.g. `005_add_due_date.sql`) — migrations run
   automatically on server start.
2. Add a case for it in `BoardView.jsx`'s column-building logic — reuse
   `client/src/lib/groupBy.js` for the actual grouping.
3. Add the option to the "Group by" `<select>` in `App.jsx`.

## First-time setup

Requires [Node.js](https://nodejs.org) (LTS).

```bash
npm run install:all
```

## Development

Runs the API (port 4000) and the Vite dev server (port 5173, proxying
`/api` to the API) together, both reachable on your LAN:

```bash
npm run dev
```

Open `http://localhost:5173` locally, or `http://<your-lan-ip>:5173` from
another machine on the same network.

## Running it for the team (single process)

Builds the frontend and serves it directly from the Express server, so
there's only one process to keep running:

```bash
npm start
```

The server prints the URLs it's listening on, e.g.:

```
Local:   http://localhost:4000
Network: http://192.168.1.23:4000
```

Share the `Network` URL with your team. Make sure your firewall allows
inbound connections on that port for your local network.

## Running it with Docker

No Node.js install needed on the host — just [Docker](https://www.docker.com/).

```bash
docker compose up -d --build
```

This builds the client, then runs the server as a single container on port
4000, with `server/data/` bind-mounted from the host so the SQLite database
persists across container restarts/rebuilds. Same URLs as above apply:

```
http://localhost:4000
http://<your-lan-ip>:4000
```

Useful commands:

```bash
docker compose logs -f      # follow server logs
docker compose down         # stop and remove the container
```

To change the port, edit the `ports` mapping in `docker-compose.yml` (e.g.
`"8080:4000"` to serve on 8080 while the app still listens on 4000
internally).

## Notes

- There's no login and no per-user identity — anyone on the LAN can view and
  edit anything. The team member list (managed via "Team" in the header) is
  just a set of assignable people, not accounts.
- Multiple people editing at once is supported at the data level (SQLite),
  and the UI polls every few seconds to pick up others' changes.

## License

[MIT](LICENSE)
