import { useState } from "react";
import "./App.css";
import { authClient } from "./auth-client";
import LoginBar from "./components/LoginBar";
import { CardForm } from "./components/CardForm";
import { CardList } from "./components/CardList";
import { PracticeMode } from "./components/PracticeMode";

type Mode = "manage" | "practice";

export function App() {
  const { data: session } = authClient.useSession();
  const [mode, setMode] = useState<Mode>("manage");

  return (
    <main>
      <h1>Flashcards</h1>
      <LoginBar />
      {session && (
        <>
          <nav aria-label="Mode">
            <button type="button" onClick={() => setMode("manage")} aria-pressed={mode === "manage"}>
              Manage cards
            </button>
            <button type="button" onClick={() => setMode("practice")} aria-pressed={mode === "practice"}>
              Practice
            </button>
          </nav>
          {mode === "manage" ? (
            <>
              <CardForm />
              <CardList />
            </>
          ) : (
            <PracticeMode />
          )}
        </>
      )}
    </main>
  );
}
