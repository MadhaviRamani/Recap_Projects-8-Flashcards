import useSWR from "swr";
import { CARDS_URL, fetcher, type Card } from "../api/cards";

export function CardList() {
  const { data: cards, error, isLoading } = useSWR<Card[]>(CARDS_URL, fetcher);

  return (
    <section aria-label="My cards">
      <h2>My cards</h2>
      {error ? (
        <p role="alert">Could not load your cards: {error.message}</p>
      ) : isLoading || !cards ? (
        <p>Loading cards...</p>
      ) : cards.length === 0 ? (
        <p>No cards yet. Add your first one above.</p>
      ) : (
        <ul>
          {cards.map((card) => (
            <li key={card.id}>
              <strong>{card.question}</strong>
              <p>{card.answer}</p>
              {card.topic && <small>{card.topic}</small>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
