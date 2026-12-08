import { Actions, ALERT, APP_SHELL, Button, MUTED, Screen } from './ui'

type LoadErrorViewProps = {
  message: string
  onReset: () => void
}

export const LoadErrorView = ({ message, onReset }: LoadErrorViewProps) => (
  <div className={APP_SHELL}>
    <Screen>
      <section className="grid gap-3">
        <h1 className="text-2xl leading-snug font-[650] tracking-tight">기록을 읽지 못했습니다</h1>
        <p className={ALERT} role="alert">
          {message}
        </p>
        <p className={MUTED}>저장된 기록은 그대로 두었습니다. 새로 시작하면 기존 기록이 지워집니다.</p>
      </section>
      <Actions>
        <Button variant="danger" onClick={onReset}>
          기록을 지우고 새로 시작
        </Button>
      </Actions>
    </Screen>
  </div>
)
