Create the repository and both projects.

> Tip: do it in small steps — first the backend, then the frontend, then the README.

## Done when

### Repository
- [ ] The repository is on GitHub.
- [ ] `backend/.env` is **not** in it.
- [ ] `backend/.env.example` lists every variable the backend needs, with placeholders instead of real values.

### Backend (`backend/`)
- [ ] `npm run dev` starts the server on port **3001**.
- [ ] `npm test` is green with one smoke test of `GET /api/health`.
- [ ] `npm test` runs the tests once and ends (no watch mode).
- [ ] JSON parser is set up.
- [ ] Health route `GET /api/health` → 200 `{ "status": "ok" }`.
- [ ] 404 for unknown routes.
- [ ] One central error handler that answers with `{ "error": ... }`.

### Frontend (`frontend/`)
- [ ] `npm run dev` opens the page on port **5173**.
- [ ] `npm test` is green with one smoke test of the `App` component.
- [ ] `vite.config.ts` forwards `/api` to `http://localhost:3001`.
- [ ] `vite.config.ts` fixes the port (`strictPort`), because the GitHub callback URL uses port 5173.

### README
- [ ] `README.md` in the root has the commands that start both projects.
