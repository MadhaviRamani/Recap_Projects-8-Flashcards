# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Flashcards full-stack app (neue fische Recap Project 8): users log in with GitHub and manage their own cards (`question`, `answer`, optional `topic`, `known` flag). `README.md` is the spec: it holds the API contract, validation rules and the ticket list. Read it before implementing a route.

## Repository layout

Two independent npm projects, `backend/` and `frontend/`, each with its own `package.json`, lockfile and `.gitignore`. There is **no root `package.json` and no shared code**. Run npm commands inside the respective folder.

## Commands

Backend (`cd backend`):
- `npm run dev`: start the server with `tsx watch` on port 3001
- `npm test`: Vitest single run (`vitest run`, no watch mode)
- `npx vitest run src/app.test.ts -t "health"`: run a single file / test by name
- `npm run typecheck`: `tsc --noEmit`
- `npm run build` / `npm start`: compile to `dist/` and run it

Frontend (`cd frontend`):
- `npm run dev`: Vite on port 5173
- `npm test`: Vitest single run (jsdom + Testing Library)
- `npx vitest run src/App.test.ts`: run a single file
- `npm run lint`: ESLint (typescript-eslint, react-hooks, react-refresh)
- `npm run build`: `tsc -b && vite build` (also the frontend typecheck)

## Architecture

**Request flow:** The browser only talks to `localhost:5173`. Vite proxies `/api/*` to `http://localhost:3001` (`frontend/vite.config.ts`). As a result the session cookie is same-origin, so the backend has **no CORS setup**. Keep it that way. The port is fixed with `strictPort: true` because the GitHub OAuth callback URL is `http://localhost:5173/api/auth/callback/github`.

**Backend** (Express 5, ESM, TypeScript with `NodeNext`):
- `src/app.ts` exports `createApp()`, which builds the app without listening. Tests pass it to Supertest. `src/server.ts` loads `.env` with Node's built-in `process.loadEnvFile()` (no dotenv) and calls `listen`.
- Middleware order in `createApp`: `express.json()` → routes → `notFound` → `errorHandler`. New routers must be mounted before `notFound`.
- `src/middleware/errorHandler.ts` is the single place that formats errors. Every error response is `{ "error": "message" }`. Status comes from `err.status`/`err.statusCode`. For 5xx the handler logs the error and the client only gets `"Internal server error"`. Express 5 forwards rejected promises from async handlers automatically, so don't wrap handlers in try/catch just to call `next`.
- Relative imports must use the `.js` extension (e.g. `./middleware/notFound.js`) because of `NodeNext` resolution.
- Env vars are listed in `backend/.env.example` (`PORT`, `MONGODB_URI`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`). When adding a variable, add a placeholder there too.

**Frontend** (React + Vite + TypeScript, SWR planned for data fetching):
- `App` is a **named export** (`export function App`). `main.tsx` and tests import it as `{ App }`.
- Vitest config lives inside `vite.config.ts` (`defineConfig` from `vitest/config`). `src/setupTests.ts` registers the `@testing-library/jest-dom` matchers.
- Call the API with relative URLs (`/api/...`), never `http://localhost:3001`.

## API rules (from README, easy to get wrong)

- Card responses expose `id`, never `_id`, `__v` or the owner.
- The owner always comes from the session (Better Auth), never from the request body.
- Unknown id, malformed ObjectId, or another user's card → **404** (never 403).
- `PUT` replaces all fields: `question`, `answer`, `known` (boolean) required; missing `topic` means `""`. On 400 nothing is changed.
- `question`/`answer` are required, non-empty after trim. Max lengths: question 200, answer 500, topic 40.
- `DELETE` returns 204 with no body.

## Workflow

One branch and one pull request per ticket (branch names like `ticket-1-setup`). Tickets are listed in `README.md` and tracked as GitHub issues in `MadhaviRamani/Recap_Projects-8-Flashcards`.
