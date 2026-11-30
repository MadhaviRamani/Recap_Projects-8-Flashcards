Log in with GitHub and protect the routes.

## Done when

### Frontend
- [ ] The page shows a **"Log in with GitHub"** button when you are not logged in.
- [ ] After the login it shows your name and a logout button.
- [ ] Logout works.
- [ ] If the backend cannot be reached, the page says so. It does **not** show the login button as if nobody were logged in.

### Backend
- [ ] `GET /api/me` returns the user when logged in and **401** otherwise.
- [ ] A `requireAuth` middleware protects all `/api/cards` routes (401 without a login).
- [ ] `/api/health` stays public.
- [ ] No second login method: no passwords, no registration.

### Secrets and config
- [ ] OAuth secrets are in `backend/.env`, not in the code, the history or a pull request.
- [ ] `BETTER_AUTH_URL` is the address of the page (`http://localhost:5173`), not of the backend.

### Tests
- [ ] `npm test` in `backend/` stays green.
- [ ] The app now needs environment variables when it loads; the tests must **not** depend on your `.env`.
