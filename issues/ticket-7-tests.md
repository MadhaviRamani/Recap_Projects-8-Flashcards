Keep it small. Show that the most important rules hold.

## Done when

`npm test` is green in both projects and contains at least:

### Backend: three tests with Supertest
- [ ] A request without login answers **401**.
- [ ] A `POST` with an invalid card answers **400**.
- [ ] A user cannot reach the card of another user (**404**).
- [ ] Tests must **not** write to your real database.

How you act as a logged-in user in a test is up to you. One way is to stub the session lookup with `vi.spyOn`, as you did with the model in Backend Testing.

### Frontend: one test with Testing Library
- [ ] The form shows the error message when the API answers **400**.
- [ ] The test needs no backend: stub `fetch` or your API module.

### Check that each test can fail
- [ ] Break the code on purpose, see each test go red, and fix it again.
