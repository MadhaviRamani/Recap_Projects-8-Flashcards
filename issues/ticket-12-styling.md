Bonus: style the app and split it into pages, with a dark mode toggle.

## Done when

### Pages
- [ ] The app has three pages: **Cards** (add form + My cards), **Practice** and **Settings**
- [ ] The page tabs are a bar fixed to the bottom of the screen
- [ ] Settings shows the logged-in user with the Log out button

### Dark mode
- [ ] Settings has a Dark mode toggle switch (light / dark)
- [ ] The choice is saved in `localStorage` and survives a reload
- [ ] On the first visit the app follows the operating system's setting

### Styling
- [ ] The Vite starter CSS is removed
- [ ] Forms have labels above full-width fields and a filled main button
- [ ] My cards is a list of cards with a topic badge and Known / Edit / Delete actions
- [ ] Practice shows one centred flashcard with Known / Not known buttons
- [ ] Error messages are red
- [ ] Works in light and dark mode and on a phone-sized screen

### Tests
- [ ] Unit tests for the dark mode toggle
- [ ] The Playwright tests pass with the new pages
