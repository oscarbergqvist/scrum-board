# Scrum Board

A minimal, self-hosted scrum board for a small team on an intranet. One
machine runs the app; everyone else on the LAN opens it in a browser.

- **Backend**: Node.js + Express + SQLite (via the built-in `node:sqlite`
  module — no native build tools required).
- **Frontend**: React + Vite.
- **Data**: a single `server/data/scrum.db` file. Back it up by copying that
  file.

## Project layout

```
server/   Express API + SQLite database + migrations
client/   React frontend
```

The API is intentionally "dumb": it stores and returns backlog items and
team members as plain records. All grouping/layout logic (list, board,
by-assignee, and future views like calendar or by-milestone) lives in the
frontend under `client/src/views/`, registered in `client/src/lib/views.js`.
Adding a new view is:

1. If it needs new data (e.g. a due date or milestone), add a column via a
   new file in `server/src/migrations/` (e.g. `002_add_due_date.sql`) —
   migrations run automatically on server start.
2. Add a new component in `client/src/views/`.
3. Register it in `client/src/lib/views.js`.

Existing views can reuse `client/src/lib/groupBy.js` for grouping by any
field.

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

- There's no login — team members pick their name from a list ("You are:")
  which is just remembered in that browser, for attribution/defaults. Manage
  the team member list via "Manage team" in the header.
- Multiple people editing at once is supported at the data level (SQLite),
  and the UI polls every few seconds to pick up others' changes.

## License

[MIT](LICENSE)
