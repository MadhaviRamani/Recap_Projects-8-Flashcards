// Must be the FIRST import in server.ts: other modules read process.env when they load.
try {
  process.loadEnvFile();
} catch {
  // No .env file – rely on the real environment.
}