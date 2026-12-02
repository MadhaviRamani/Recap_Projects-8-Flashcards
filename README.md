# Recap_Projects-8-Flashcards

This recap project has **one** challenge. The whole task is on this page: the app, the structure, the API contract and the tickets. There is no template and no starter: you create the repository and both projects yourself. How you use Claude Code is up to you.

## Flashcards – Full Stack with Login

A flashcard app where every user logs in with GitHub and manages their own cards.
A card has a **question** (front), an **answer** (back), an optional **topic**, and a **known** flag
that the user can toggle while practicing.

Recap Project 8 – neue fische, Backend Development.

### Features

- **Cards:** add cards, and see, filter, edit, delete and mark them as known. Cards look like playing cards.
- **Practice:** one card at a time. The card flips over to show the answer; mark it known or not known.
- **Settings:** your GitHub account with Log out, and a dark mode toggle (saved in the browser).
- Works on a phone: the three pages are tabs in a bar at the bottom of the screen.

---

## Tech Stack

| Part     | Technologies                                                                      |
| -------- | --------------------------------------------------------------------------------- |
| Backend  | Node.js, Express 5, TypeScript, MongoDB with mongoose, Better Auth (GitHub login) |
| Frontend | React, Vite, TypeScript, SWR                                                      |
| Testing  | Vitest, Supertest (backend), Testing Library (frontend), Playwright (end-to-end)  |

---

## Project Structure

One repository with two independent projects. Each has its own `package.json`, dependencies,
scripts and `.gitignore`. There is no root `package.json` and no shared code.

flashcards/
├── README.md
├── backend/
│   ├── package.json
│   ├── .gitignore        # includes .env
│   ├── .env.example
│   └── src/
└── frontend/
    ├── package.json
    ├── .gitignore
    └── src/

The frontend calls `/api` on its own address. Vite forwards `/api` to the backend on port 3001,
so the session cookie is sent automatically and the backend needs no CORS setup.

---

## Prerequisites

- Node.js and npm
- A **GitHub OAuth App** with the callback URL
  `http://localhost:5173/api/auth/callback/github`
- A **MongoDB Atlas** cluster with a database user and network access
- (Optional) **Bruno** to test the API

---

## Setup

### 1. Clone the repository

```bash
git clone https://github.com/MadhaviRamani/Recap_Projects-8-Flashcards.git
cd flashcards
```

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env
```

Fill in your own values in `backend/.env` (see `.env.example` for all variables).
`.env` is never committed.

### 3. Frontend

```bash
cd frontend
npm install
```

---

## Start the App

Open **two terminals**:

```bash
# Terminal 1 – backend (http://localhost:3001)
cd backend
npm run dev
```

```bash
# Terminal 2 – frontend (http://localhost:5173)
cd frontend
npm run dev
```

Then open <http://localhost:5173> in the browser.

## Run the Tests

```bash
# Backend (Vitest + Supertest)
cd backend
npm test
```

```bash
# Frontend (Vitest + Testing Library)
cd frontend
npm test

# End-to-end (Playwright). It starts the Vite dev server itself and fakes the API,
# so no backend, database or GitHub login is needed.
npx playwright install chromium   # only once
npm run test:e2e
```

---

## API Contract

All errors have the shape `{ "error": "message" }`.

A card in a response looks like this (no `_id`, `__v` or owner):

```json
{
  "id": "6740c1f0a1b2c3d4e5f60718",
  "question": "What does CORS stand for?",
  "answer": "Cross-Origin Resource Sharing",
  "topic": "web",
  "known": false
}
```

| Route                   | Request body                         | Success                           | Errors        |
| ----------------------- | ------------------------------------ | --------------------------------- | ------------- |
| `GET /api/health`       | –                                    | 200 `{ "status": "ok" }`          | –             |
| `GET /api/me`           | –                                    | 200 the logged-in user            | 401           |
| `GET /api/cards`        | –                                    | 200 array of the user's own cards | 401           |
| `POST /api/cards`       | `{ question, answer, topic? }`       | 201 new card (`known: false`)     | 400, 401      |
| `PUT /api/cards/:id`    | `{ question, answer, topic, known }` | 200 updated card                  | 400, 401, 404 |
| `DELETE /api/cards/:id` | –                                    | 204 no body                       | 401, 404      |

### Rules

- `question` and `answer` are required and must not be empty after trimming.
- Max lengths: question 200, answer 500, topic 40. `topic` is optional (empty string allowed).
- The owner of a card always comes from the session, never from the request body.
- An unknown id, an invalid id, or another user's card returns **404** (never 403).
- `PUT` replaces all fields. `question`, `answer` and `known` are required; `known` must be a boolean.
  Missing or wrongly typed fields return 400 and nothing is changed. A missing `topic` means an empty topic.
- Login, callback and logout routes are provided by Better Auth.

### Testing card routes with Bruno

Card routes need a login. Log in on <http://localhost:5173>, copy the cookie
`better-auth.session_token` from DevTools (Application → Cookies), and send it in Bruno
as a header: `Cookie: better-auth.session_token=<value>`.

---

## Tickets

Workflow: one branch and one pull request per ticket.

- [x] **Ticket 1 – Setup:** repo, both projects, health route, 404 + central error handler, smoke tests, Vite proxy, README
- [x] **Ticket 2 – Login and Logout:** GitHub login with Better Auth, `GET /api/me`, `requireAuth` middleware
- [x] **Ticket 3 – Add a Card:** form + `POST /api/cards` with validation
- [x] **Ticket 4 – See My Cards:** list with loading, error and empty states; only own cards
- [x] **Ticket 5 – Edit a Card / Mark as Known:** `PUT /api/cards/:id`
- [x] **Ticket 6 – Delete a Card:** `DELETE /api/cards/:id`
- [x] **Ticket 7 – Tests:** backend (401, 400, other user's card → 404) and frontend (form shows 400 error)

### Bonus

- [x] **Ticket 8 –** Practice mode (one card at a time, reveal answer, mark known / not known)
- [x] **Ticket 9 –** Filter cards by topic or known status (`GET /api/cards?known=false&topic=web`)
- [x] **Ticket 10 –** Handle an expired session (redirect to login with a message)
- [x] **Ticket 11 –** End-to-end test with Playwright
- [x] **Ticket 12 –** Styling, three pages (Cards, Practice, Settings) with a bottom tab bar, dark mode toggle
- [x] **Ticket 13 –** Playing-card style: card grid, flip animation in Practice, symbols on buttons
- [x] **Ticket 14 –** Icon-only Edit and Delete buttons
