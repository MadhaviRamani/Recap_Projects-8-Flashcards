import { useState } from "react";
import useSWR, { mutate } from "swr";
import { CARDS_URL, fetcher, updateCard, type Card } from "../api/cards";

// Practice one card at a time: show the question, reveal the answer,
// then mark the card as known or not known and move on to the next one.
export function PracticeMode() {
  const { data: cards, error, isLoading } = useSWR<Card[]>(CARDS_URL, fetcher);
  const [index, setIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  async function handleMark(card: Card, known: boolean) {
    setSaveError(null);
    setSaving(true);
    try {
      // PUT replaces all fields: send the whole card with the new `known` value.
      await updateCard(card.id, { ...card, known });
      await mutate(CARDS_URL);
      setIndex((i) => i + 1);
      setShowAnswer(false);
    } catch (err) {
      // Stay on this card so the user can try again.
      setSaveError(err instanceof Error ? err.message : "Could not save the card");
    } finally {
      setSaving(false);
    }
  }

  function restart() {
    setIndex(0);
    setShowAnswer(false);
    setSaveError(null);
  }

  let content;
  if (error) {
    content = <p role="alert">Could not load your cards: {error.message}</p>;
  } else if (isLoading || !cards) {
    content = <p>Loading cards...</p>;
  } else if (cards.length === 0) {
    content = <p>No cards to practise yet. Add some first.</p>;
  } else if (index >= cards.length) {
    content = (
      <>
        <p>Done! You went through all {cards.length} cards.</p>
        <button type="button" onClick={restart}>
          Start again
        </button>
      </>
    );
  } else {
    const card = cards[index];
    content = (
      <article>
        <p>
          Card {index + 1} of {cards.length}
        </p>
        {card.topic && <small>{card.topic}</small>}
        <h3>{card.question}</h3>

        {showAnswer ? (
          <>
            <p>{card.answer}</p>
            {saveError && <p role="alert">{saveError}</p>}
            <button type="button" onClick={() => handleMark(card, true)} disabled={saving}>
              Known
            </button>
            <button type="button" onClick={() => handleMark(card, false)} disabled={saving}>
              Not known
            </button>
          </>
        ) : (
          <button type="button" onClick={() => setShowAnswer(true)}>
            Show answer
          </button>
        )}
      </article>
    );
  }

  return (
    <section aria-label="Practice">
      <h2>Practice</h2>
      {content}
    </section>
  );
}
