import type { Card } from './card'
import { addDays, type DateKey } from './dates'
import type { ProgressStore } from './progress'
import { isPass, type ReviewOutcome } from './scheduler'

export const NEW_CARDS_PER_DAY = 10
const PERCENT = 100

export type SessionFilter = {
  /** Levels to include. Empty means every level. */
  levels: readonly number[]
  /** Topic to include. null means every topic. */
  topic: string | null
}

export const ALL_CARDS_FILTER: SessionFilter = { levels: [], topic: null }

export type SessionPlan = { due: Card[]; fresh: Card[] }
export type ReviewRecord = { card: Card; outcome: ReviewOutcome }
export type SessionSummary = {
  total: number
  passed: number
  timedOut: number
  accuracyPercent: number
  missed: Card[]
}

const matchesFilter = (card: Card, filter: SessionFilter): boolean =>
  (filter.levels.length === 0 || filter.levels.includes(card.level)) &&
  (filter.topic === null || filter.topic === card.topic)

const countIntroducedOn = (store: ProgressStore, day: DateKey): number =>
  Object.values(store.cards).filter((progress) => progress.firstSeen === day).length

/** Picks today's cards: everything due, then new cards up to the daily allowance. */
export const planSession = (
  cards: readonly Card[],
  store: ProgressStore,
  today: DateKey,
  filter: SessionFilter = ALL_CARDS_FILTER,
): SessionPlan => {
  const matching = cards.filter((card) => matchesFilter(card, filter))
  const due = matching.filter((card) => {
    const progress = store.cards[card.id]
    return progress !== undefined && progress.dueDate <= today
  })
  const allowance = Math.max(0, NEW_CARDS_PER_DAY - countIntroducedOn(store, today))
  const fresh = matching
    .filter((card) => store.cards[card.id] === undefined)
    .toSorted((a, b) => a.level - b.level)
    .slice(0, allowance)
  return { due, fresh }
}

export const summarizeSession = (records: readonly ReviewRecord[]): SessionSummary => {
  const passed = records.filter((record) => isPass(record.outcome)).length
  return {
    total: records.length,
    passed,
    timedOut: records.filter((record) => record.outcome.timedOut).length,
    accuracyPercent: records.length === 0 ? 0 : Math.round((passed / records.length) * PERCENT),
    missed: records.filter((record) => !isPass(record.outcome)).map((record) => record.card),
  }
}

/** Consecutive active days ending today, or yesterday when today has no review yet. */
export const countStreak = (activeDates: readonly DateKey[], today: DateKey): number => {
  const active = new Set(activeDates)
  const start = active.has(today) ? today : addDays(today, -1)
  let streak = 0
  for (let day = start; active.has(day); day = addDays(day, -1)) {
    streak += 1
  }
  return streak
}

export const listTopics = (cards: readonly Card[]): string[] =>
  [...new Set(cards.map((card) => card.topic))].toSorted()
