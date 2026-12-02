import { useState, type FormEvent } from "react";
import { deleteCard, refreshCards, updateCard, type Card } from "../api/cards";

// One card in the list: shows it, toggles "known", edits it in place and deletes it.
export function CardItem({ card }: { card: Card }) {
  const [isEditing, setIsEditing] = useState(false);
  const [question, setQuestion] = useState(card.question);
  const [answer, setAnswer] = useState(card.answer);
  const [topic, setTopic] = useState(card.topic);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function toggleKnown() {
    try {
      // PUT replaces all fields: send the whole card with `known` flipped.
      await updateCard(card.id, { ...card, known: !card.known });
      await refreshCards();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Could not update the card");
    }
  }

  async function handleDelete() {
    if (!window.confirm("Delete this card?")) return;
    try {
      await deleteCard(card.id);
      await refreshCards();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Could not delete the card");
    }
  }

  function startEditing() {
    // Start from the current values, not from an earlier cancelled edit.
    setQuestion(card.question);
    setAnswer(card.answer);
    setTopic(card.topic);
    setError(null);
    setIsEditing(true);
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await updateCard(card.id, { question, answer, topic, known: card.known });
      await refreshCards();
      setIsEditing(false);
    } catch (err) {
      // Shows the server's message, e.g. "Question is required". Stays in edit mode.
      setError(err instanceof Error ? err.message : "Could not save the card");
    } finally {
      setSaving(false);
    }
  }

  if (isEditing) {
    return (
      <li className="card">
        <form className="card-form" onSubmit={handleSave} aria-label="Edit card">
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

          <div className="form-actions">
            <button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save"}
            </button>
            <button type="button" onClick={() => setIsEditing(false)}>
              Cancel
            </button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li className="card">
      <strong>{card.question}</strong>
      <p>{card.answer}</p>
      {card.topic && <small className="topic">{card.topic}</small>}
      <div className="card-actions">
        <label>
          <input type="checkbox" checked={card.known} onChange={toggleKnown} />
          Known
        </label>
        <button type="button" onClick={startEditing}>
          Edit
        </button>
        <button type="button" onClick={handleDelete}>
          Delete
        </button>
      </div>
    </li>
  );
}
