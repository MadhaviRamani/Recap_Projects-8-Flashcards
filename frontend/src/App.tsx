import { useState } from "react";
import "./App.css";
import { authClient } from "./auth-client";
import LoginBar from "./components/LoginBar";
import { CardForm } from "./components/CardForm";
import { CardList } from "./components/CardList";
import { PracticeMode } from "./components/PracticeMode";
import { Settings } from "./components/Settings";

type Page = "cards" | "practice" | "settings";

export function App() {
  const { data: session } = authClient.useSession();
  const [page, setPage] = useState<Page>("cards");

  return (
    <main>
      <h1 className="logo">
        <span className="logo-card" aria-hidden="true">
          ♠
        </span>
        Flashcards
      </h1>
      {/* Logged out (or still loading): only the login bar. Logged in: it lives on Settings. */}
      {!session && <LoginBar />}
      {session && (
        <>
          {page === "cards" && (
            <>
              <CardForm />
              <CardList />
            </>
          )}
          {page === "practice" && <PracticeMode />}
          {page === "settings" && <Settings />}
          {/* After the content, so the Tab key order matches the bar at the bottom of the screen */}
          <nav aria-label="Pages">
            <button type="button" onClick={() => setPage("cards")} aria-pressed={page === "cards"}>
              Cards
            </button>
            <button type="button" onClick={() => setPage("practice")} aria-pressed={page === "practice"}>
              Practice
            </button>
            <button type="button" onClick={() => setPage("settings")} aria-pressed={page === "settings"}>
              Settings
            </button>
          </nav>
        </>
      )}
    </main>
  );
}
