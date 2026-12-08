import type { SessionSummary } from '../domain/session'

type ResultViewProps = {
  summary: SessionSummary
  onHome: () => void
}

export const ResultView = ({ summary, onHome }: ResultViewProps) => (
  <main className="screen">
    <section className="today">
      <h1 className="label">복습 결과</h1>
      <p className="count">
        <span className="count-number">정답률 {summary.accuracyPercent}%</span>
      </p>
      <p className="muted">
        {summary.total}장 중 {summary.passed}장 통과
      </p>
      <p className="muted">30초 초과 {summary.timedOut}장</p>
    </section>

    {summary.missed.length > 0 && (
      <section className="missed">
        <h2 className="label">다시 볼 카드</h2>
        {summary.missed.map((card) => (
          <details key={card.id}>
            <summary>{card.question}</summary>
            <ol className="answer">
              {card.answer.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ol>
          </details>
        ))}
      </section>
    )}

    <div className="actions">
      <button type="button" className="button button-primary" onClick={onHome}>
        홈으로
      </button>
    </div>
  </main>
)
