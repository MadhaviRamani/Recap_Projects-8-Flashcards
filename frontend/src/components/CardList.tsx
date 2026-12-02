import { useState, type FormEvent } from "react";
import useSWR from "swr";
import { cardsUrl, fetcher, type Card, type CardFilter } from "../api/cards";
import { CardItem } from "./CardItem";

export function CardList() {
  // 1. The chosen filter. Empty = show everything.
  const [filter, setFilter] = useState<CardFilter>({ known: "", topic: "" });
  // What is typed in the topic field (not applied until Enter).
  const [topicInput, setTopicInput] = useState("");

  // On Enter: filter by the typed topic, then clear the field.
  // Enter on an empty field removes the topic filter.
  function applyTopic(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFilter({ ...filter, topic: topicInput.trim() });
    setTopicInput("");
  }

  // 2. The SWR key is the URL, so a new filter loads a new list.
  //    keepPreviousData keeps the old list visible while the new one loads.
  const { data: cards, error, isLoading } = useSWR<Card[]>(cardsUrl(filter), fetcher, {
    keepPreviousData: true,
  });

  const isFiltered = filter.known !== "" || filter.topic.trim() !== "";

  return (
    <section aria-label="My cards">
      <h2>My cards</h2>

      {/* 3. The filter bar */}
      <div role="search" className="filter-bar">
        <label>
          Status
          <select
            value={filter.known}
            onChange={(e) => setFilter({ ...filter, known: e.target.value as CardFilter["known"] })}
          >
            <option value="">All</option>
            <option value="false">Not known</option>
            <option value="true">Known</option>
          </select>
        </label>
        {/* The topic field is in a small form, so Enter submits it. */}
        <form onSubmit={applyTopic} aria-label="Filter by topic">
          <label>
            Topic
            <input
              value={topicInput}
              onChange={(e) => setTopicInput(e.target.value)}
              placeholder="e.g. Web, then Enter"
            />
          </label>
        </form>
        {/* Shows which topic is active, because the field is empty after Enter. */}
        {filter.topic && <p>Topic: {filter.topic}</p>}
      </div>

      {error ? (
        <p role="alert">Could not load your cards: {error.message}</p>
      ) : isLoading || !cards ? (
        <p>Loading cards...</p>
      ) : cards.length === 0 ? (
        // 4. A different message when the filter finds nothing
        <p>{isFiltered ? "No cards match this filter." : "No cards yet. Add your first one above."}</p>
      ) : (
        <ul className="card-list">
          {cards.map((card) => (
            <CardItem key={card.id} card={card} />
          ))}
        </ul>
      )}
    </section>
  );
}
