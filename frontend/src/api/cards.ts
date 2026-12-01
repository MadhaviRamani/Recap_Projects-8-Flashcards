import { mutate } from "swr";

export type Card = {
  id: string;
  question: string;
  answer: string;
  topic: string;
  known: boolean;
};

export type NewCard = { question: string; answer: string; topic: string };
export type CardUpdate = NewCard & { known: boolean };
export const CARDS_URL = "/api/cards";

// Where to send the user when the session has expired.
export const EXPIRED_URL = "/?expired=1";

// Turn a non-2xx response into an Error carrying the server's { error } message.
// 401 means the session has expired: go to the login page with a message.
async function errorFrom(res: Response): Promise<Error> {
  if (res.status === 401) {
    window.location.assign(EXPIRED_URL);
  }
  const body = await res.json().catch(() => null);
  return new Error(body?.error ?? `Request failed (${res.status})`);
}

// SWR fetcher: GET a URL and return its JSON, or throw with the server's message.
export async function fetcher<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw await errorFrom(res);
  return res.json();
}

export async function createCard(input: NewCard): Promise<Card> {
  const res = await fetch(CARDS_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw await errorFrom(res);
  return res.json();
}
export async function updateCard(id: string, input: CardUpdate): Promise<Card> {
  const res = await fetch(`${CARDS_URL}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw await errorFrom(res);
  return res.json();
}

// DELETE answers 204 with no body, so there is nothing to parse on success.
export async function deleteCard(id: string): Promise<void> {
  const res = await fetch(`${CARDS_URL}/${id}`, { method: "DELETE" });
  if (!res.ok) throw await errorFrom(res);
}

export type CardFilter = { known: "" | "true" | "false"; topic: string };

// Build the URL for the card list, e.g. "/api/cards?known=false&topic=web".
// Empty filters are left out, so no filter gives just "/api/cards".
export function cardsUrl(filter: CardFilter): string {
  const params = new URLSearchParams();
  if (filter.known) params.set("known", filter.known);
  if (filter.topic.trim()) params.set("topic", filter.topic.trim());
  const query = params.toString();
  return query ? `${CARDS_URL}?${query}` : CARDS_URL;
}

// Reload every card list, filtered or not.
export function refreshCards() {
  return mutate((key) => typeof key === "string" && key.startsWith(CARDS_URL));
}
