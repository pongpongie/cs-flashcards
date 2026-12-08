import { LEVEL_LABELS } from '../domain/card'
import type { SessionFilter, SessionPlan } from '../domain/session'
import { topicLabel } from './labels'
import { Actions, Bar, Button, FIELD, FIELD_CONTROL, LABEL, MUTED, Screen, SECTION } from './ui'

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
const STAT_LABEL = 'text-sm text-muted'
const STAT_VALUE = 'text-xl font-[650] tabular-nums'
const CHIP =
  'min-h-13 cursor-pointer rounded-ui border border-line bg-surface font-semibold text-ink aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-accent-ink'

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
    <Screen>
      <Bar>
        <p className="font-[650]">CS 카드</p>
        <Button variant="quiet" onClick={onOpenSettings}>
          설정
        </Button>
      </Bar>

      <section className="grid gap-1">
        <h1 className={LABEL}>오늘 볼 카드</h1>
        <p className="text-2xl leading-none font-semibold">
          <span className="mr-0.5 text-[3.5rem] font-bold tracking-tight tabular-nums">
            {sessionSize}
          </span>
          장
        </p>
        <p className={MUTED}>
          복습 {plan.due.length}장, 새 카드 {plan.fresh.length}장
        </p>
      </section>

      <dl className="grid grid-cols-[1fr_2fr] gap-5 border-y border-line py-5">
        <div>
          <dt className={STAT_LABEL}>연속</dt>
          <dd className={STAT_VALUE}>{streak}일</dd>
        </div>
        <div>
          <dt className={STAT_LABEL}>학습한 카드</dt>
          <dd className={STAT_VALUE}>
            {learnedCount} / {totalCount}
          </dd>
        </div>
      </dl>

      <section className={SECTION} aria-label="카드 조건">
        <div className="grid grid-cols-4 gap-2" role="group" aria-label="난이도">
          {LEVEL_LABELS.map((label, level) => (
            <button
              key={label}
              type="button"
              className={CHIP}
              aria-pressed={filter.levels.includes(level)}
              onClick={() => onFilterChange({ ...filter, levels: toggleLevel(filter.levels, level) })}
            >
              {label}
            </button>
          ))}
        </div>
        <label className={FIELD}>
          <span>주제</span>
          <select
            className={FIELD_CONTROL}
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

      <Actions>
        {sessionSize === 0 && (
          <p className={MUTED}>
            {isFiltered
              ? '이 조건에 맞는 카드가 오늘은 없습니다.'
              : '오늘 볼 카드가 없습니다. 다음 복습은 내일 표시됩니다.'}
          </p>
        )}
        <Button variant="primary" disabled={sessionSize === 0} onClick={onStart}>
          시작
        </Button>
      </Actions>
    </Screen>
  )
}
