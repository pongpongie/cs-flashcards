import type { SessionSummary } from '../domain/session'
import { Actions, AnswerList, Button, LABEL, MUTED, Screen, SECTION } from './ui'

type ResultViewProps = {
  summary: SessionSummary
  onHome: () => void
}

export const ResultView = ({ summary, onHome }: ResultViewProps) => (
  <Screen>
    <section className="grid gap-1">
      <h1 className={LABEL}>복습 결과</h1>
      <p className="text-[3.5rem] leading-tight font-bold tracking-tight tabular-nums">
        정답률 {summary.accuracyPercent}%
      </p>
      <p className={MUTED}>
        {summary.total}장 중 {summary.passed}장 통과
      </p>
      <p className={MUTED}>30초 초과 {summary.timedOut}장</p>
    </section>

    {summary.missed.length > 0 && (
      <section className={SECTION}>
        <h2 className={LABEL}>다시 볼 카드</h2>
        {summary.missed.map((card) => (
          <details key={card.id} className="border-t border-line py-3.5">
            <summary className="cursor-pointer font-semibold">{card.question}</summary>
            <AnswerList lines={card.answer} className="pt-3" />
          </details>
        ))}
      </section>
    )}

    <Actions>
      <Button variant="primary" onClick={onHome}>
        홈으로
      </Button>
    </Actions>
  </Screen>
)
