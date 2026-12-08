import { useState } from 'react'
import { LEVEL_LABELS, type Card } from '../domain/card'
import { ANSWER_TIME_LIMIT_SECONDS, type Grade, type ReviewOutcome } from '../domain/scheduler'
import type { ReviewRecord } from '../domain/session'
import { topicLabel } from './labels'
import { useCountdown } from './useCountdown'

type ReviewViewProps = {
  queue: readonly Card[]
  onGrade: (card: Card, outcome: ReviewOutcome) => void
  onFinish: (records: readonly ReviewRecord[]) => void
}

type ReviewCardProps = {
  card: Card
  onGrade: (outcome: ReviewOutcome) => void
}

const PERCENT = 100
const TIME_LIMIT_MS = ANSWER_TIME_LIMIT_SECONDS * 1000

/** Moves keyboard and screen reader focus to content that just appeared. */
const focusOnMount = (element: HTMLElement | null) => {
  element?.focus()
}

const ReviewCard = ({ card, onGrade }: ReviewCardProps) => {
  const [startedAt] = useState(() => Date.now())
  // null until the answer is revealed, then whether the reveal came after the limit.
  const [wasRevealedLate, setWasRevealedLate] = useState<boolean | null>(null)
  const isRevealed = wasRevealedLate !== null
  const remaining = useCountdown(ANSWER_TIME_LIMIT_SECONDS, startedAt, !isRevealed)
  const isTimedOut = wasRevealedLate ?? remaining === 0
  const reveal = () => setWasRevealedLate(Date.now() - startedAt >= TIME_LIMIT_MS)
  const grade = (value: Grade) => onGrade({ grade: value, timedOut: isTimedOut })

  return (
    <>
      <div className="timer" data-timed-out={isTimedOut}>
        <p className="timer-text">
          {isTimedOut ? `${ANSWER_TIME_LIMIT_SECONDS}초 초과` : `남은 시간 ${remaining}초`}
        </p>
        <div className="timer-track" aria-hidden="true">
          <span style={{ width: `${(remaining / ANSWER_TIME_LIMIT_SECONDS) * PERCENT}%` }} />
        </div>
      </div>

      <article className="card">
        <p className="tags">
          <span>{topicLabel(card.topic)}</span>
          <span>{LEVEL_LABELS[card.level]}</span>
        </p>
        <h1 className="question" tabIndex={-1} ref={focusOnMount}>
          {card.question}
        </h1>
        {isRevealed && (
          <ol className="answer" tabIndex={-1} ref={focusOnMount}>
            {card.answer.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ol>
        )}
      </article>

      <div className="actions">
        {isRevealed && isTimedOut && (
          <p className="muted">{ANSWER_TIME_LIMIT_SECONDS}초를 넘겨 내일 다시 표시됩니다.</p>
        )}
        {isRevealed ? (
          <div className="button-pair">
            <button type="button" className="button" onClick={() => grade('wrong')}>
              틀림
            </button>
            <button type="button" className="button button-primary" onClick={() => grade('correct')}>
              맞음
            </button>
          </div>
        ) : (
          <button type="button" className="button button-primary" onClick={reveal}>
            답 보기
          </button>
        )}
      </div>
    </>
  )
}

export const ReviewView = ({ queue, onGrade, onFinish }: ReviewViewProps) => {
  const [records, setRecords] = useState<readonly ReviewRecord[]>([])
  const card = queue[records.length]

  if (card === undefined) {
    return null
  }

  const handleGrade = (outcome: ReviewOutcome) => {
    const nextRecords = [...records, { card, outcome }]
    onGrade(card, outcome)
    if (nextRecords.length === queue.length) {
      onFinish(nextRecords)
      return
    }
    setRecords(nextRecords)
  }

  return (
    <main className="screen">
      <header className="bar">
        <p className="muted">
          {records.length + 1} / {queue.length}
        </p>
        <button type="button" className="button button-quiet" onClick={() => onFinish(records)}>
          그만하기
        </button>
      </header>
      <ReviewCard key={card.id} card={card} onGrade={handleGrade} />
    </main>
  )
}
