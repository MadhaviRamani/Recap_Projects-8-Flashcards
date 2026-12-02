import { useState, type FormEvent } from "react";
import { createCard, refreshCards } from "../api/cards";

export function CardForm() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [topic, setTopic] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await createCard({ question, answer, topic });
      setQuestion("");
      setAnswer("");
      setTopic("");
      await refreshCards(); // reload the list so the new card appears
    } catch (err) {
      // Shows the server's message, e.g. "Question is required".
      setError(err instanceof Error ? err.message : "Could not save the card");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="card-form" onSubmit={handleSubmit} aria-label="Add a card">
      <h2>Add a card</h2>

      <label>
        Question
        <textarea value={question} onChange={(e) => setQuestion(e.target.value)} maxLength={200} />
      </label>

      <label>
        Answer
        <textarea value={answer} onChange={(e) => setAnswer(e.target.value)} maxLength={500} />
      </label>

      <label>
        Topic (optional)
        <input value={topic} onChange={(e) => setTopic(e.target.value)} maxLength={40} />
      </label>

      {error && <p role="alert">{error}</p>}

      <button type="submit" disabled={saving}>
        <span aria-hidden="true">＋</span> {saving ? "Saving..." : "Add card"}
      </button>
    </form>
  );
}
