import { beforeEach, describe, expect, test } from 'vitest'
import { createEmptyStore } from '../domain/progress'
import { recordReview } from '../domain/scheduler'
import {
  createProgressRepository,
  parseStoreJson,
  serializeStore,
  STORAGE_KEY,
} from './progressRepository'

const TODAY = '2026-12-08'
const CORRECT = { grade: 'correct', timedOut: false } as const

const brokenStorage = (): Storage =>
  ({
    getItem: () => {
      throw new Error('blocked')
    },
    setItem: () => {
      throw new Error('quota exceeded')
    },
    removeItem: () => {
      throw new Error('blocked')
    },
  }) as unknown as Storage

describe('progressRepository', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  test('returns an empty store when nothing is saved', () => {
    const repository = createProgressRepository(localStorage)

    expect(repository.load()).toEqual({ ok: true, store: createEmptyStore() })
  })

  test('loads what was saved', () => {
    const repository = createProgressRepository(localStorage)
    const store = recordReview(createEmptyStore(), 'os-001', CORRECT, TODAY)

    repository.save(store)

    expect(repository.load()).toEqual({ ok: true, store })
  })

  test('reports corrupted data instead of replacing it', () => {
    localStorage.setItem(STORAGE_KEY, '{"version":1,"cards":{"a":{"box":9}}}')
    const repository = createProgressRepository(localStorage)

    const result = repository.load()

    expect(result.ok).toBe(false)
    expect(localStorage.getItem(STORAGE_KEY)).not.toBeNull()
  })

  test('removes saved progress on clear', () => {
    const repository = createProgressRepository(localStorage)
    repository.save(recordReview(createEmptyStore(), 'os-001', CORRECT, TODAY))

    repository.clear()

    expect(repository.load()).toEqual({ ok: true, store: createEmptyStore() })
  })

  test('returns an error result when the storage throws', () => {
    const repository = createProgressRepository(brokenStorage())

    expect(repository.load().ok).toBe(false)
    expect(repository.save(createEmptyStore())).toEqual({
      ok: false,
      error: '기록을 저장하지 못했습니다: quota exceeded',
    })
    expect(repository.clear().ok).toBe(false)
  })
})

describe('parseStoreJson', () => {
  test('round-trips an exported store', () => {
    const store = recordReview(createEmptyStore(), 'db-003', CORRECT, TODAY)

    expect(parseStoreJson(serializeStore(store))).toEqual({ ok: true, store })
  })

  test('rejects text that is not JSON', () => {
    const result = parseStoreJson('not json')

    expect(result.ok).toBe(false)
  })

  test('rejects JSON with the wrong shape', () => {
    const result = parseStoreJson('{"version":2,"cards":{},"activeDates":[]}')

    expect(result).toMatchObject({ ok: false })
  })
})
