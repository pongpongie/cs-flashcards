import { addDays, type DateKey } from './dates'
import { MAX_BOX, type CardProgress, type ProgressStore } from './progress'

/** Days until the next review after passing a card that sits in box N. */
export const REVIEW_INTERVAL_DAYS = [1, 3, 7, 14, 30] as const
const RETRY_INTERVAL_DAYS = 1
export const ANSWER_TIME_LIMIT_SECONDS = 30

export type Grade = 'correct' | 'wrong'
export type ReviewOutcome = { grade: Grade; timedOut: boolean }

/** A card passes only when answered correctly within the time limit. */
export const isPass = (outcome: ReviewOutcome): boolean =>
  outcome.grade === 'correct' && !outcome.timedOut

const intervalForBox = (box: number): number =>
  REVIEW_INTERVAL_DAYS[box] ?? REVIEW_INTERVAL_DAYS[REVIEW_INTERVAL_DAYS.length - 1]!

export const applyReview = (
  previous: CardProgress | undefined,
  outcome: ReviewOutcome,
  today: DateKey,
): CardProgress => {
  const base: CardProgress = previous ?? {
    box: 0,
    dueDate: today,
    firstSeen: today,
    correctCount: 0,
    wrongCount: 0,
    timeoutCount: 0,
  }
  const passed = isPass(outcome)
  return {
    ...base,
    box: passed ? Math.min(base.box + 1, MAX_BOX) : 0,
    dueDate: addDays(today, passed ? intervalForBox(base.box) : RETRY_INTERVAL_DAYS),
    correctCount: base.correctCount + (outcome.grade === 'correct' ? 1 : 0),
    wrongCount: base.wrongCount + (outcome.grade === 'wrong' ? 1 : 0),
    timeoutCount: base.timeoutCount + (outcome.timedOut ? 1 : 0),
  }
}

export const recordReview = (
  store: ProgressStore,
  cardId: string,
  outcome: ReviewOutcome,
  today: DateKey,
): ProgressStore => ({
  ...store,
  cards: { ...store.cards, [cardId]: applyReview(store.cards[cardId], outcome, today) },
  activeDates: store.activeDates.includes(today)
    ? store.activeDates
    : [...store.activeDates, today],
})
