import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    env: {
      MONGODB_URI: "mongodb://localhost:27017/flashcards-test",
      BETTER_AUTH_SECRET: "test-secret-at-least-32-characters-long",
      BETTER_AUTH_URL: "http://localhost:5173",
      GITHUB_CLIENT_ID: "test-client-id",
      GITHUB_CLIENT_SECRET: "test-client-secret",
    },
  },
});