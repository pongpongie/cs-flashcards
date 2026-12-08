import { describe, expect, test } from 'vitest'
import { addDays, toDateKey } from './dates'
import { createEmptyStore, type CardProgress } from './progress'
import { applyReview, isPass, recordReview } from './scheduler'

const TODAY = '2026-12-08'
const CORRECT = { grade: 'correct', timedOut: false } as const
const WRONG = { grade: 'wrong', timedOut: false } as const
const SLOW_CORRECT = { grade: 'correct', timedOut: true } as const

const progressInBox = (box: number): CardProgress => ({
  box,
  dueDate: TODAY,
  firstSeen: '2026-12-01',
  correctCount: box,
  wrongCount: 0,
  timeoutCount: 0,
})

describe('dates', () => {
  test('formats a local date as a zero-padded key', () => {
    expect(toDateKey(new Date(2027, 0, 5))).toBe('2027-01-05')
  })

  test('adds days across month and year boundaries', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDays('2027-03-01', -1)).toBe('2027-02-28')
  })

  test('throws on a malformed date key', () => {
    expect(() => addDays('2026/12/08', 1)).toThrow('invalid date key')
  })
})

describe('isPass', () => {
  test('passes only a correct answer inside the time limit', () => {
    expect(isPass(CORRECT)).toBe(true)
    expect(isPass(WRONG)).toBe(false)
    expect(isPass(SLOW_CORRECT)).toBe(false)
  })
})

describe('applyReview', () => {
  test('schedules a new card for tomorrow in box 1 when passed', () => {
    const result = applyReview(undefined, CORRECT, TODAY)

    expect(result).toMatchObject({
      box: 1,
      dueDate: '2026-12-09',
      firstSeen: TODAY,
      correctCount: 1,
    })
  })

  test.each([
    [1, 3],
    [2, 7],
    [3, 14],
    [4, 30],
  ])('spaces a passed card in box %i by %i days', (box, days) => {
    const result = applyReview(progressInBox(box), CORRECT, TODAY)

    expect(result.dueDate).toBe(addDays(TODAY, days))
  })

  test('keeps a passed card in the last box', () => {
    expect(applyReview(progressInBox(4), CORRECT, TODAY).box).toBe(4)
  })

  test('sends a wrong card back to box 0 and shows it tomorrow', () => {
    const result = applyReview(progressInBox(3), WRONG, TODAY)

    expect(result).toMatchObject({ box: 0, dueDate: '2026-12-09', wrongCount: 1 })
  })

  test('treats a correct answer past the time limit as a failed review', () => {
    const result = applyReview(progressInBox(2), SLOW_CORRECT, TODAY)

    expect(result).toMatchObject({ box: 0, dueDate: '2026-12-09', timeoutCount: 1 })
    expect(result.correctCount).toBe(3)
  })

  test('does not mutate the previous progress', () => {
    const previous = progressInBox(2)

    applyReview(previous, WRONG, TODAY)

    expect(previous).toEqual(progressInBox(2))
  })
})

describe('recordReview', () => {
  test('stores the card progress and marks today active once', () => {
    const empty = createEmptyStore()

    const once = recordReview(empty, 'os-001', CORRECT, TODAY)
    const twice = recordReview(once, 'os-002', WRONG, TODAY)

    expect(Object.keys(twice.cards)).toEqual(['os-001', 'os-002'])
    expect(twice.activeDates).toEqual([TODAY])
    expect(empty).toEqual(createEmptyStore())
  })
})
