import { createApp } from "./app.js";

// Load backend/.env if it exists (Node's built-in loader, no dotenv needed).
try {
  process.loadEnvFile();
} catch {
  // No .env file – rely on the real environment.
}

const port = Number(process.env.PORT) || 3001;

createApp().listen(port, () => {
  console.log(`Backend running on http://localhost:${port}`);
});
