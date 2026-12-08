import { LEVEL_LABELS } from '../domain/card'
import type { SessionFilter, SessionPlan } from '../domain/session'
import { topicLabel } from './labels'

type HomeViewProps = {
  plan: SessionPlan
  streak: number
  learnedCount: number
  totalCount: number
  topics: readonly string[]
  filter: SessionFilter
  onFilterChange: (filter: SessionFilter) => void
  onStart: () => void
  onOpenSettings: () => void
}

const ALL_TOPICS_VALUE = ''

const toggleLevel = (levels: readonly number[], level: number): number[] =>
  levels.includes(level) ? levels.filter((item) => item !== level) : [...levels, level]

export const HomeView = ({
  plan,
  streak,
  learnedCount,
  totalCount,
  topics,
  filter,
  onFilterChange,
  onStart,
  onOpenSettings,
}: HomeViewProps) => {
  const sessionSize = plan.due.length + plan.fresh.length
  const isFiltered = filter.levels.length > 0 || filter.topic !== null

  return (
    <main className="screen">
      <header className="bar">
        <p className="brand">CS 카드</p>
        <button type="button" className="button button-quiet" onClick={onOpenSettings}>
          설정
        </button>
      </header>

      <section className="today">
        <h1 className="label">오늘 볼 카드</h1>
        <p className="count">
          <span className="count-number">{sessionSize}</span>장
        </p>
        <p className="muted">
          복습 {plan.due.length}장, 새 카드 {plan.fresh.length}장
        </p>
      </section>

      <dl className="stats">
        <div>
          <dt>연속</dt>
          <dd>{streak}일</dd>
        </div>
        <div>
          <dt>학습한 카드</dt>
          <dd>
            {learnedCount} / {totalCount}
          </dd>
        </div>
      </dl>

      <section className="filters" aria-label="카드 조건">
        <div className="chips" role="group" aria-label="난이도">
          {LEVEL_LABELS.map((label, level) => (
            <button
              key={label}
              type="button"
              className="chip"
              aria-pressed={filter.levels.includes(level)}
              onClick={() => onFilterChange({ ...filter, levels: toggleLevel(filter.levels, level) })}
            >
              {label}
            </button>
          ))}
        </div>
        <label className="field">
          <span>주제</span>
          <select
            value={filter.topic ?? ALL_TOPICS_VALUE}
            onChange={(event) =>
              onFilterChange({
                ...filter,
                topic: event.target.value === ALL_TOPICS_VALUE ? null : event.target.value,
              })
            }
          >
            <option value={ALL_TOPICS_VALUE}>전체</option>
            {topics.map((topic) => (
              <option key={topic} value={topic}>
                {topicLabel(topic)}
              </option>
            ))}
          </select>
        </label>
      </section>

      <div className="actions">
        {sessionSize === 0 && (
          <p className="muted">
            {isFiltered
              ? '이 조건에 맞는 카드가 오늘은 없습니다.'
              : '오늘 볼 카드가 없습니다. 다음 복습은 내일 표시됩니다.'}
          </p>
        )}
        <button
          type="button"
          className="button button-primary"
          disabled={sessionSize === 0}
          onClick={onStart}
        >
          시작
        </button>
      </div>
    </main>
  )
}
