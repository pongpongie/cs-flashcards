type LoadErrorViewProps = {
  message: string
  onReset: () => void
}

export const LoadErrorView = ({ message, onReset }: LoadErrorViewProps) => (
  <div className="app">
    <main className="screen">
      <section className="today">
        <h1 className="question">기록을 읽지 못했습니다</h1>
        <p className="alert" role="alert">
          {message}
        </p>
        <p className="muted">
          저장된 기록은 그대로 두었습니다. 새로 시작하면 기존 기록이 지워집니다.
        </p>
      </section>
      <div className="actions">
        <button type="button" className="button button-danger" onClick={onReset}>
          기록을 지우고 새로 시작
        </button>
      </div>
    </main>
  </div>
)
