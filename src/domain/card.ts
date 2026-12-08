import { z } from 'zod'

export const LEVEL_LABELS = ['입문', '기초', '중급', '심화'] as const
export const MAX_LEVEL = LEVEL_LABELS.length - 1
const MAX_ANSWER_LINES = 5

export const cardSchema = z.object({
  id: z.string().min(1),
  topic: z.string().min(1),
  level: z.number().int().min(0).max(MAX_LEVEL),
  question: z.string().min(1),
  answer: z.array(z.string().min(1)).min(1).max(MAX_ANSWER_LINES),
})

export type Card = z.infer<typeof cardSchema>

/** Validates raw card data and rejects duplicate ids. Throws on invalid input. */
export const parseCards = (raw: unknown): Card[] => {
  const cards = z.array(cardSchema).parse(raw)
  const seen = new Set<string>()
  for (const card of cards) {
    if (seen.has(card.id)) {
      throw new Error(`duplicate card id: ${card.id}`)
    }
    seen.add(card.id)
  }
  return cards
}
