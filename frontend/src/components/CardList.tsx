import useSWR from "swr";
import { CARDS_URL, fetcher, type Card } from "../api/cards";

// Minimal list for ticket 3. Loading, error and empty states follow in ticket 4.
export function CardList() {
  const { data: cards } = useSWR<Card[]>(CARDS_URL, fetcher);

  if (!cards) return null;

  return (
    <ul>
      {cards.map((card) => (
        <li key={card.id}>
          <strong>{card.question}</strong>
          <p>{card.answer}</p>
          {card.topic && <small>{card.topic}</small>}
        </li>
      ))}
    </ul>
  );
}
