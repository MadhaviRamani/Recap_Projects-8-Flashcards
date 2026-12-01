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

// Turn a non-2xx response into an Error carrying the server's { error } message.
async function errorFrom(res: Response): Promise<Error> {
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
