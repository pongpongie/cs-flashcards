import { describe, expect, test } from 'vitest'
import { parseCards, type Card } from './card'
import { createEmptyStore, type ProgressStore } from './progress'
import { countStreak, listTopics, NEW_CARDS_PER_DAY, planSession, summarizeSession } from './session'
import { loadCards } from '../data/cards'

const TODAY = '2026-12-08'

const makeCard = (id: string, overrides: Partial<Card> = {}): Card => ({
  id,
  topic: 'os',
  level: 1,
  question: `${id} 질문`,
  answer: ['결론', '이유', '대가'],
  ...overrides,
})

const storeWith = (entries: Record<string, { dueDate: string; firstSeen: string }>): ProgressStore => ({
  ...createEmptyStore(),
  cards: Object.fromEntries(
    Object.entries(entries).map(([id, dates]) => [
      id,
      { box: 1, correctCount: 1, wrongCount: 0, timeoutCount: 0, ...dates },
    ]),
  ),
})

describe('parseCards', () => {
  test('rejects duplicate ids', () => {
    expect(() => parseCards([makeCard('a'), makeCard('a')])).toThrow('duplicate card id: a')
  })

  test('rejects a card without an answer', () => {
    expect(() => parseCards([makeCard('a', { answer: [] })])).toThrow()
  })

  test('accepts every bundled card file', () => {
    const cards = loadCards()

    expect(cards.length).toBeGreaterThan(200)
  })
})

describe('planSession', () => {
  test('includes cards due today or earlier and skips future ones', () => {
    const cards = [makeCard('past'), makeCard('today'), makeCard('future')]
    const store = storeWith({
      past: { dueDate: '2026-12-01', firstSeen: '2026-11-30' },
      today: { dueDate: TODAY, firstSeen: '2026-12-07' },
      future: { dueDate: '2026-12-09', firstSeen: '2026-12-07' },
    })

    const plan = planSession(cards, store, TODAY)

    expect(plan.due.map((card) => card.id)).toEqual(['past', 'today'])
    expect(plan.fresh).toEqual([])
  })

  test('limits new cards to the daily allowance, lowest level first', () => {
    const hard = Array.from({ length: 8 }, (_, index) => makeCard(`hard-${index}`, { level: 3 }))
    const easy = Array.from({ length: 8 }, (_, index) => makeCard(`easy-${index}`, { level: 0 }))

    const plan = planSession([...hard, ...easy], createEmptyStore(), TODAY)

    expect(plan.fresh).toHaveLength(NEW_CARDS_PER_DAY)
    expect(plan.fresh.slice(0, 8).every((card) => card.level === 0)).toBe(true)
  })

  test('subtracts cards already introduced today from the allowance', () => {
    const cards = Array.from({ length: 20 }, (_, index) => makeCard(`card-${index}`))
    const seenToday = Object.fromEntries(
      cards.slice(0, 7).map((card) => [card.id, { dueDate: '2026-12-09', firstSeen: TODAY }]),
    )

    const plan = planSession(cards, storeWith(seenToday), TODAY)

    expect(plan.fresh).toHaveLength(3)
  })

  test('applies level and topic filters', () => {
    const cards = [
      makeCard('os-easy', { level: 0 }),
      makeCard('os-hard', { level: 3 }),
      makeCard('db-easy', { level: 0, topic: 'db' }),
    ]

    const plan = planSession(cards, createEmptyStore(), TODAY, { levels: [0], topic: 'os' })

    expect(plan.fresh.map((card) => card.id)).toEqual(['os-easy'])
  })
})

describe('summarizeSession', () => {
  test('counts passes, timeouts and missed cards', () => {
    const records = [
      { card: makeCard('a'), outcome: { grade: 'correct', timedOut: false } },
      { card: makeCard('b'), outcome: { grade: 'wrong', timedOut: false } },
      { card: makeCard('c'), outcome: { grade: 'correct', timedOut: true } },
    ] as const

    const summary = summarizeSession(records)

    expect(summary).toMatchObject({ total: 3, passed: 1, timedOut: 1, accuracyPercent: 33 })
    expect(summary.missed.map((card) => card.id)).toEqual(['b', 'c'])
  })

  test('returns zero accuracy for an empty session', () => {
    expect(summarizeSession([]).accuracyPercent).toBe(0)
  })
})

describe('countStreak', () => {
  test('counts consecutive days ending today', () => {
    expect(countStreak(['2026-12-06', '2026-12-07', TODAY], TODAY)).toBe(3)
  })

  test('keeps the streak when today has no review yet', () => {
    expect(countStreak(['2026-12-06', '2026-12-07'], TODAY)).toBe(2)
  })

  test('resets after a missed day', () => {
    expect(countStreak(['2026-12-04', '2026-12-05'], TODAY)).toBe(0)
  })
})

describe('listTopics', () => {
  test('returns unique topics in alphabetical order', () => {
    const cards = [makeCard('a', { topic: 'os' }), makeCard('b', { topic: 'db' }), makeCard('c')]

    expect(listTopics(cards)).toEqual(['db', 'os'])
  })
})
