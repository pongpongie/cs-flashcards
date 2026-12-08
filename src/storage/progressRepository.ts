import { createEmptyStore, progressStoreSchema, type ProgressStore } from '../domain/progress'

export const STORAGE_KEY = 'cs-flashcards.progress.v1'

export type StoreResult = { ok: true; store: ProgressStore } | { ok: false; error: string }
export type SaveResult = { ok: true } | { ok: false; error: string }

export type ProgressRepository = {
  load: () => StoreResult
  save: (store: ProgressStore) => SaveResult
  clear: () => SaveResult
}

const describeError = (error: unknown): string =>
  error instanceof Error ? error.message : String(error)

/** Parses exported or stored JSON. Never throws: invalid data comes back as an error. */
export const parseStoreJson = (text: string): StoreResult => {
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch (error) {
    return { ok: false, error: `JSON 형식이 아닙니다: ${describeError(error)}` }
  }
  const parsed = progressStoreSchema.safeParse(raw)
  if (!parsed.success) {
    const issue = parsed.error.issues[0]
    const where = issue ? `${issue.path.join('.')}: ${issue.message}` : '알 수 없는 오류'
    return { ok: false, error: `기록 형식이 맞지 않습니다 (${where})` }
  }
  return { ok: true, store: parsed.data }
}

export const serializeStore = (store: ProgressStore): string => JSON.stringify(store, null, 2)

export const createProgressRepository = (storage: Storage): ProgressRepository => ({
  load: () => {
    try {
      const text = storage.getItem(STORAGE_KEY)
      return text === null ? { ok: true, store: createEmptyStore() } : parseStoreJson(text)
    } catch (error) {
      return { ok: false, error: `저장소를 읽지 못했습니다: ${describeError(error)}` }
    }
  },
  save: (store) => {
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(store))
      return { ok: true }
    } catch (error) {
      return { ok: false, error: `기록을 저장하지 못했습니다: ${describeError(error)}` }
    }
  },
  clear: () => {
    try {
      storage.removeItem(STORAGE_KEY)
      return { ok: true }
    } catch (error) {
      return { ok: false, error: `기록을 지우지 못했습니다: ${describeError(error)}` }
    }
  },
})
