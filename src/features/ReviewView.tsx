import { motion, useMotionValue, useTransform, type PanInfo } from 'motion/react'
import { useEffect, useState } from 'react'
import { LEVEL_LABELS, type Card } from '../domain/card'
import { ANSWER_TIME_LIMIT_SECONDS, type Grade, type ReviewOutcome } from '../domain/scheduler'
import type { ReviewRecord } from '../domain/session'
import { topicLabel } from './labels'
import { Actions, AnswerList, Bar, Button, BUTTON_PAIR, CountdownRing, MUTED, Screen } from './ui'
import { useCountdown } from './useCountdown'

type ReviewViewProps = {
  queue: readonly Card[]
  onGrade: (card: Card, outcome: ReviewOutcome) => void
  onUndo: () => void
  onFinish: (records: readonly ReviewRecord[]) => void
}

type ReviewCardProps = {
  card: Card
  onGrade: (outcome: ReviewOutcome) => void
}

const TIME_LIMIT_MS = ANSWER_TIME_LIMIT_SECONDS * 1000
const SWIPE_OFFSET_THRESHOLD_PX = 96
const SWIPE_VELOCITY_THRESHOLD_PX_PER_S = 500
const TILT_RANGE_PX = 200
const TILT_DEGREES = 4
const KEY_GRADES: Readonly<Record<string, Grade>> = { ArrowRight: 'correct', ArrowLeft: 'wrong' }
const TYPING_TAGS = ['INPUT', 'SELECT', 'TEXTAREA']

/** Right means correct, left means wrong. A short or slow drag grades nothing. */
export const gradeForSwipe = (offsetX: number, velocityX: number): Grade | null => {
  const isFarEnough = Math.abs(offsetX) >= SWIPE_OFFSET_THRESHOLD_PX
  const isFastEnough = Math.abs(velocityX) >= SWIPE_VELOCITY_THRESHOLD_PX_PER_S
  if (!isFarEnough && !isFastEnough) {
    return null
  }
  return (isFarEnough ? offsetX : velocityX) > 0 ? 'correct' : 'wrong'
}

const isTypingTarget = (target: EventTarget | null): boolean =>
  target instanceof HTMLElement && TYPING_TAGS.includes(target.tagName)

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
  const dragX = useMotionValue(0)
  const tilt = useTransform(dragX, [-TILT_RANGE_PX, TILT_RANGE_PX], [-TILT_DEGREES, TILT_DEGREES])

  const reveal = () => setWasRevealedLate(Date.now() - startedAt >= TIME_LIMIT_MS)
  const grade = (value: Grade) => onGrade({ grade: value, timedOut: isTimedOut })

  useEffect(() => {
    if (!isRevealed) {
      return
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      const value = KEY_GRADES[event.key]
      if (value !== undefined && !isTypingTarget(event.target)) {
        onGrade({ grade: value, timedOut: isTimedOut })
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isRevealed, isTimedOut, onGrade])

  const handleDragEnd = (_event: unknown, info: PanInfo) => {
    const value = gradeForSwipe(info.offset.x, info.velocity.x)
    if (value !== null) {
      grade(value)
    }
  }

  return (
    <>
      <div className="flex items-center gap-3">
        <CountdownRing
          remaining={remaining}
          total={ANSWER_TIME_LIMIT_SECONDS}
          isTimedOut={isTimedOut}
        />
        <p className={isTimedOut ? 'text-[0.9375rem] font-semibold text-danger' : MUTED}>
          {isTimedOut ? `${ANSWER_TIME_LIMIT_SECONDS}초 초과` : `남은 시간 ${remaining}초`}
        </p>
      </div>

      <motion.article
        className="grid touch-pan-y content-start gap-4"
        style={{ x: dragX, rotate: tilt }}
        drag={isRevealed ? 'x' : false}
        dragSnapToOrigin
        onDragEnd={handleDragEnd}
      >
        <p className="flex gap-2 text-sm text-muted">
          <span>{topicLabel(card.topic)}</span>
          <span className="border-l border-line pl-2">{LEVEL_LABELS[card.level]}</span>
        </p>
        <h1 className="text-2xl leading-snug font-[650] tracking-tight" tabIndex={-1} ref={focusOnMount}>
          {card.question}
        </h1>
        {isRevealed && (
          <AnswerList
            lines={card.answer}
            className="border-t border-line pt-5 text-[1.0625rem]"
            tabIndex={-1}
            ref={focusOnMount}
          />
        )}
      </motion.article>

      <Actions>
        {isRevealed && (
          <p className={MUTED}>
            {isTimedOut
              ? `${ANSWER_TIME_LIMIT_SECONDS}초를 넘겨 내일 다시 표시됩니다.`
              : '카드를 오른쪽으로 밀면 맞음, 왼쪽으로 밀면 틀림입니다.'}
          </p>
        )}
        {isRevealed ? (
          <div className={BUTTON_PAIR}>
            <Button onClick={() => grade('wrong')}>틀림</Button>
            <Button variant="primary" onClick={() => grade('correct')}>
              맞음
            </Button>
          </div>
        ) : (
          <Button variant="primary" onClick={reveal}>
            답 보기
          </Button>
        )}
      </Actions>
    </>
  )
}

export const ReviewView = ({ queue, onGrade, onUndo, onFinish }: ReviewViewProps) => {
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

  const handleUndo = () => {
    onUndo()
    setRecords(records.slice(0, -1))
  }

  return (
    <Screen>
      <Bar>
        <p className={MUTED}>
          {records.length + 1} / {queue.length}
        </p>
        <div className="flex">
          <Button variant="quiet" disabled={records.length === 0} onClick={handleUndo}>
            되돌리기
          </Button>
          <Button variant="quiet" onClick={() => onFinish(records)}>
            그만하기
          </Button>
        </div>
      </Bar>
      <ReviewCard key={card.id} card={card} onGrade={handleGrade} />
    </Screen>
  )
}
