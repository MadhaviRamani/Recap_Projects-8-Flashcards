import mongoose, { type HydratedDocument, type InferSchemaType } from "mongoose";

const cardSchema = new mongoose.Schema(
  {
    question: { type: String, required: true, trim: true, maxlength: 200 },
    answer: { type: String, required: true, trim: true, maxlength: 500 },
    topic: { type: String, default: "", trim: true, maxlength: 40 },
    known: { type: Boolean, default: false },
    // Better Auth user id of the owner. Always set from the session, never from the request body.
    owner: { type: String, required: true, index: true },
  },
  { timestamps: true },
);

export type CardDocument = HydratedDocument<InferSchemaType<typeof cardSchema>>;

export const Card = mongoose.model("Card", cardSchema);

// The shape every card route sends: `id` instead of `_id`, no `__v`, no owner.
export function toCardResponse(card: CardDocument) {
  return {
    id: card._id.toString(),
    question: card.question,
    answer: card.answer,
    topic: card.topic,
    known: card.known,
  };
}
