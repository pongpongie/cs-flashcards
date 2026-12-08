import { useState } from 'react'
import type { Card } from './domain/card'
import { toDateKey, type DateKey } from './domain/dates'
import { createEmptyStore, type ProgressStore } from './domain/progress'
import { recordReview, type ReviewOutcome } from './domain/scheduler'
import {
  ALL_CARDS_FILTER,
  countStreak,
  listTopics,
  planSession,
  summarizeSession,
  type ReviewRecord,
  type SessionFilter,
  type SessionSummary,
} from './domain/session'
import { HomeView } from './features/HomeView'
import { LoadErrorView } from './features/LoadErrorView'
import { ResultView } from './features/ResultView'
import { ReviewView } from './features/ReviewView'
import { SettingsView } from './features/SettingsView'
import type { ProgressRepository, SaveResult } from './storage/progressRepository'

type View =
  | { name: 'home' }
  | { name: 'review'; queue: Card[] }
  | { name: 'result'; summary: SessionSummary }
  | { name: 'settings' }

export type AppProps = {
  cards: readonly Card[]
  repository: ProgressRepository
  getToday?: () => DateKey
}

const currentDateKey = (): DateKey => toDateKey(new Date())

export const App = ({ cards, repository, getToday = currentDateKey }: AppProps) => {
  const [initial] = useState(() => repository.load())
  const [store, setStore] = useState<ProgressStore | null>(initial.ok ? initial.store : null)
  const [error, setError] = useState<string | null>(initial.ok ? null : initial.error)
  const [view, setView] = useState<View>({ name: 'home' })
  const [filter, setFilter] = useState<SessionFilter>(ALL_CARDS_FILTER)

  const persist = (next: ProgressStore): SaveResult => {
    const result = repository.save(next)
    setStore(next)
    setError(result.ok ? null : result.error)
    return result
  }

  const resetProgress = (): SaveResult => {
    const result = repository.clear()
    if (result.ok) {
      setStore(createEmptyStore())
    }
    setError(result.ok ? null : result.error)
    return result
  }

  if (store === null) {
    return <LoadErrorView message={error ?? ''} onReset={resetProgress} />
  }

  const today = getToday()
  const plan = planSession(cards, store, today, filter)
  const goHome = () => setView({ name: 'home' })

  const handleGrade = (card: Card, outcome: ReviewOutcome) => {
    persist(recordReview(store, card.id, outcome, today))
  }

  const handleFinish = (records: readonly ReviewRecord[]) => {
    setView(records.length === 0 ? { name: 'home' } : { name: 'result', summary: summarizeSession(records) })
  }

  return (
    <div className="app">
      {error !== null && (
        <p className="alert" role="alert">
          {error}
        </p>
      )}
      {view.name === 'home' && (
        <HomeView
          plan={plan}
          streak={countStreak(store.activeDates, today)}
          learnedCount={Object.keys(store.cards).length}
          totalCount={cards.length}
          topics={listTopics(cards)}
          filter={filter}
          onFilterChange={setFilter}
          onStart={() => setView({ name: 'review', queue: [...plan.due, ...plan.fresh] })}
          onOpenSettings={() => setView({ name: 'settings' })}
        />
      )}
      {view.name === 'review' && (
        <ReviewView queue={view.queue} onGrade={handleGrade} onFinish={handleFinish} />
      )}
      {view.name === 'result' && <ResultView summary={view.summary} onHome={goHome} />}
      {view.name === 'settings' && (
        <SettingsView
          store={store}
          today={today}
          onImport={persist}
          onReset={resetProgress}
          onBack={goHome}
        />
      )}
    </div>
  )
}
