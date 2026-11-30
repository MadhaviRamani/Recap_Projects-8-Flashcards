Edit a card and mark it as known with `PUT /api/cards/:id`.

## Done when

- [ ] You can change **question**, **answer** and **topic** of a card with `PUT /api/cards/:id`.
- [ ] You can mark a card as **known** and **not known** again.
- [ ] The list shows the new values after the request, also after a reload.
- [ ] A `PUT` with an empty or a missing question answers **400** and does not change the card.
- [ ] An unknown id answers **404**.

## Rules (from README)

- `PUT` replaces all fields. `question`, `answer` and `known` are required; `known` must be a boolean.
- Missing or wrongly typed fields return 400 and nothing is changed. A missing `topic` means an empty topic.
- An unknown id, an invalid id, or another user's card returns **404** (never 403).
