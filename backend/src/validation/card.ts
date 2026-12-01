export const LIMITS = { question: 200, answer: 500, topic: 40 } as const;

export type NewCardInput = { question: string; answer: string; topic: string };

export type UpdateCardInput =  {
  question?: string;
  answer?: string;
  topic?: string;
  known: boolean;
};

type Result<T> =
  | { data: T; error?: undefined }
  | { error: string; data?: undefined };

function requiredText(
  value: unknown,
  label: string,
  max: number,
): Result<string> {
  if (typeof value !== "string" || value.trim() === "") {
    return { error: `${label} is required` };
  }
  const text = value.trim();
  if (text.length > max) {
    return { error: `${label} must be at most ${max} characters` };
  }
  return { data: text };
}

function optionalText(
  value: unknown,
  label: string,
  max: number,
): Result<string> {
  if (value === undefined) return { data: "" };
  if (typeof value !== "string") {
    return { error: `${label} must be a string` };
  }
  const text = value.trim();
  if (text.length > max) {
    return { error: `${label} must be at most ${max} characters` };
  }
  return { data: text };
}

// Validates the body of POST /api/cards. Returns trimmed values; anything else in the
// body (owner, known, ...) is ignored.
export function validateNewCard(body: unknown): Result<NewCardInput> {
  // Express 5 leaves req.body undefined when the request has no JSON body.
  const input = (body ?? {}) as Record<string, unknown>;

  const question = requiredText(input.question, "Question", LIMITS.question);
  if (question.error !== undefined) return { error: question.error };

  const answer = requiredText(input.answer, "Answer", LIMITS.answer);
  if (answer.error !== undefined) return { error: answer.error };

  const topic = optionalText(input.topic, "Topic", LIMITS.topic);
  if (topic.error !== undefined) return { error: topic.error };

  return {
    data: { question: question.data, answer: answer.data, topic: topic.data },
  };
}

export function validateUpdateCard(body: unknown): Result<UpdateCardInput> {
  // Express 5 leaves req.body undefined when the request has no JSON body.
  const input = (body ?? {}) as Record<string, unknown>;

  const question = requiredText(input.question, "Question", LIMITS.question);
  if (question.error !== undefined) return { error: question.error };

  const answer = requiredText(input.answer, "Answer", LIMITS.answer);
  if (answer.error !== undefined) return { error: answer.error };

  const topic = optionalText(input.topic, "Topic", LIMITS.topic);
  if (topic.error !== undefined) return { error: topic.error };

  const known = input.known;
  if (typeof known !== "boolean") {
    return { error: "Known must be a boolean" };
  }
  return {
    data: {
      question: question.data,
      answer: answer.data,
      topic: topic.data,
      known: known,
    },
  };
}
