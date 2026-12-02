import { useState, type CSSProperties, type ReactNode } from "react";
import useSWR from "swr";
import { CARDS_URL, fetcher, refreshCards, updateCard, type Card } from "../api/cards";

// How many face-down cards may peek out behind the top card (so max 4 visible).
const MAX_BACK_CARDS = 3;

// A face-down card: only the back pattern, no text. `position` 1 = right behind the top card.
// The CSS tilts it by --position, so the cards fan out to the right.
function CardBack({ position, className = "" }: { position: number; className?: string }) {
  return (
    <div
      className={`card-back ${className}`}
      style={{ "--position": position } as CSSProperties}
      aria-hidden="true"
    />
  );
}

// Practice one card at a time: show the question, reveal the answer,
// then mark the card as known or not known and move on to the next one.
export function PracticeMode() {
  const { data: cards, error, isLoading } = useSWR<Card[]>(CARDS_URL, fetcher);
  const [index, setIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  // Counts the marked cards. Each new value draws a fresh face-down copy of the
  // old top card that plays the "slide under the deck" animation (0 = none yet).
  const [leavingCount, setLeavingCount] = useState(0);

  async function handleMark(card: Card, known: boolean) {
    setSaveError(null);
    setSaving(true);
    try {
      // PUT replaces all fields: send the whole card with the new `known` value.
      await updateCard(card.id, { ...card, known });
      await refreshCards();
      // The next card shows right away; the old one only lives on as the animated copy.
      setIndex((i) => i + 1);
      setShowAnswer(false);
      setLeavingCount((n) => n + 1);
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
    setLeavingCount(0);
  }

  // The deck: face-down cards behind (furthest first, so the nearest is drawn on top),
  // the card that is leaving, and the top card itself.
  function deck(cardsLeft: number, topCard: ReactNode) {
    const backCount = Math.min(MAX_BACK_CARDS, Math.max(0, cardsLeft - 1));
    const positions = Array.from({ length: backCount }, (_, i) => backCount - i);
    return (
      <div className="deck">
        {positions.map((position) => (
          <CardBack key={position} position={position} />
        ))}
        {leavingCount > 0 && (
          // The key makes React draw a new element per marked card, which restarts the animation.
          <CardBack key={`leaving-${leavingCount}`} position={backCount + 1} className="leaving" />
        )}
        {topCard}
      </div>
    );
  }

  let content;
  if (error) {
    content = <p role="alert">Could not load your cards: {error.message}</p>;
  } else if (isLoading || !cards) {
    content = <p>Loading cards...</p>;
  } else if (cards.length === 0) {
    content = <p>No cards to practise yet. Add some first.</p>;
  } else if (index >= cards.length) {
    content = deck(
      0,
      <div className="practice-card">
        <p>Done! You went through all {cards.length} cards.</p>
        <button type="button" className="primary" onClick={restart}>
          <span aria-hidden="true">↺</span> Start again
        </button>
      </div>,
    );
  } else {
    const card = cards[index];
    content = deck(
      cards.length - index,
      // The key changes when the answer is shown (or the next card comes). React then
      // draws a new <article>, which replays the CSS flip animation.
      <article key={`${card.id}-${showAnswer}`} className="practice-card">
        <p className="practice-progress">
          Card {index + 1} of {cards.length}
        </p>
        {card.topic && <small className="topic">{card.topic}</small>}
        <h3>{card.question}</h3>

        {showAnswer ? (
          <>
            <p className="practice-answer">{card.answer}</p>
            {saveError && <p role="alert">{saveError}</p>}
            <div className="practice-actions">
              <button type="button" onClick={() => handleMark(card, true)} disabled={saving}>
                <span aria-hidden="true">✓</span> Known
              </button>
              <button type="button" onClick={() => handleMark(card, false)} disabled={saving}>
                <span aria-hidden="true">✗</span> Not known
              </button>
            </div>
          </>
        ) : (
          <button type="button" className="primary" onClick={() => setShowAnswer(true)}>
            <span aria-hidden="true">↻</span> Show answer
          </button>
        )}
      </article>,
    );
  }

  return (
    <section aria-label="Practice">
      <h2>Practice</h2>
      {content}
    </section>
  );
}
