import { z } from 'zod'
import { DATE_KEY_PATTERN } from './dates'

export const MAX_BOX = 4
export const STORE_VERSION = 1

const dateKeySchema = z.string().regex(DATE_KEY_PATTERN)
const countSchema = z.number().int().nonnegative()

export const cardProgressSchema = z.object({
  box: z.number().int().min(0).max(MAX_BOX),
  dueDate: dateKeySchema,
  firstSeen: dateKeySchema,
  correctCount: countSchema,
  wrongCount: countSchema,
  timeoutCount: countSchema,
})

export const progressStoreSchema = z.object({
  version: z.literal(STORE_VERSION),
  cards: z.record(z.string(), cardProgressSchema),
  activeDates: z.array(dateKeySchema),
})

export type CardProgress = z.infer<typeof cardProgressSchema>
export type ProgressStore = z.infer<typeof progressStoreSchema>

export const createEmptyStore = (): ProgressStore => ({
  version: STORE_VERSION,
  cards: {},
  activeDates: [],
})
