import { expect, test, type Page } from "@playwright/test";

type Card = { id: string; question: string; answer: string; topic: string; known: boolean };

// Match by URL path. (A glob like "**/api/cards*" would also catch the app's
// own source file /src/api/cards.ts and break the page.)
const isCardsApi = (url: URL) => url.pathname.startsWith("/api/cards");
const isSessionApi = (url: URL) => url.pathname === "/api/auth/get-session";

const TEST_SESSION = {
  user: { id: "user-1", name: "Test User", email: "test@example.com", image: null },
  session: { id: "session-1", userId: "user-1", expiresAt: "2099-01-01T00:00:00.000Z" },
};

// Fake backend: Playwright answers the /api requests itself, so no real
// backend, database or GitHub login is needed.
async function fakeBackend(page: Page, cards: Card[]) {
  // Better Auth asks "who is logged in?" → a fake test user.
  await page.route(isSessionApi, (route) => route.fulfill({ json: TEST_SESSION }));

  // The card API: GET returns the list, POST adds a card to it.
  await page.route(isCardsApi, async (route) => {
    if (route.request().method() === "POST") {
      const input = route.request().postDataJSON();
      const card = { id: String(cards.length + 1), topic: "", known: false, ...input };
      cards.unshift(card); // newest first, like the real backend
      return route.fulfill({ status: 201, json: card });
    }
    return route.fulfill({ json: cards });
  });
}

test("a logged-in user sees their cards and can add a new one", async ({ page }) => {
  await fakeBackend(page, [
    { id: "1", question: "What is CORS?", answer: "Cross-Origin Resource Sharing", topic: "Web", known: false },
  ]);

  await page.goto("/");

  // Logged in: the page tabs are shown, and the existing card is listed.
  await expect(page.getByRole("button", { name: "Settings" })).toBeVisible();
  await expect(page.getByText("What is CORS?")).toBeVisible();

  // Fill in the "Add a card" form and send it.
  const form = page.getByRole("form", { name: "Add a card" });
  await form.getByLabel("Question").fill("What is Playwright?");
  await form.getByLabel("Answer").fill("A tool for end-to-end tests");
  await form.getByLabel("Topic (optional)").fill("Testing");
  await form.getByRole("button", { name: "Add card" }).click();

  // The new card appears in the list.
  await expect(page.getByText("What is Playwright?")).toBeVisible();
});

test("the Settings page shows the logged-in user and a logout button", async ({ page }) => {
  await fakeBackend(page, []);

  await page.goto("/");
  await page.getByRole("button", { name: "Settings" }).click();

  await expect(page.getByText("Test User")).toBeVisible();
  await expect(page.getByRole("button", { name: "Log out" })).toBeVisible();
});

test("an expired session leads to the login with a message", async ({ page }) => {
  await fakeBackend(page, []);

  // The session expires: the card API answers 401, and from then on
  // "who is logged in?" answers null. (Later routes override earlier ones.)
  let loggedIn = true;
  await page.route(isCardsApi, (route) => {
    loggedIn = false;
    return route.fulfill({ status: 401, json: { error: "Not logged in" } });
  });
  await page.route(isSessionApi, (route) =>
    loggedIn
      ? route.fulfill({ json: TEST_SESSION })
      : route.fulfill({ contentType: "application/json", body: "null" }),
  );

  await page.goto("/");

  await expect(page).toHaveURL(/\?expired=1/);
  await expect(page.getByText("Your session has expired. Please log in again.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Log in with GitHub" })).toBeVisible();
});
