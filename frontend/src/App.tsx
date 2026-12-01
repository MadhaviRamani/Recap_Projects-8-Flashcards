import "./App.css";
import { authClient } from "./auth-client";
import LoginBar from "./components/LoginBar";
import { CardForm } from "./components/CardForm";
import { CardList } from "./components/CardList";

export function App() {
  const { data: session } = authClient.useSession();

  return (
    <main>
      <h1>Flashcards</h1>
      <LoginBar />
      {session && (
        <>
          <CardForm />
          <CardList />
        </>
      )}
    </main>
  );
}
