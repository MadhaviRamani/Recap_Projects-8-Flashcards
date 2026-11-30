Add a card with a form and `POST /api/cards`.

## Done when

- [ ] The page has a form with **question**, **answer** and **topic**.
- [ ] A card is added with `POST /api/cards` and appears in the list.
- [ ] The API validates as described in the README (API Contract → Rules) and answers **400** with a useful message.
- [ ] The form shows that message.
- [ ] The card belongs to the logged-in user.

## Validation rules (from README)

- `question` and `answer` are required and must not be empty after trimming.
- Max lengths: question 200, answer 500, topic 40. `topic` is optional (empty string allowed).
- The owner of a card always comes from the session, never from the request body.
- Response: 201 with the new card (`known: false`), shaped `{ id, question, answer, topic, known }` (no `_id`, `__v` or owner).
