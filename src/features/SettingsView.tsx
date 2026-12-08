import { useState, type ChangeEvent } from 'react'
import type { DateKey } from '../domain/dates'
import type { ProgressStore } from '../domain/progress'
import { parseStoreJson, serializeStore, type SaveResult } from '../storage/progressRepository'

type SettingsViewProps = {
  store: ProgressStore
  today: DateKey
  onImport: (store: ProgressStore) => SaveResult
  onReset: () => SaveResult
  onBack: () => void
}

type Notice = { kind: 'info' | 'error'; text: string }

const countCards = (store: ProgressStore): number => Object.keys(store.cards).length

const noticeFor = (result: SaveResult, successText: string): Notice =>
  result.ok ? { kind: 'info', text: successText } : { kind: 'error', text: result.error }

const downloadText = (filename: string, text: string) => {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

export const SettingsView = ({ store, today, onImport, onReset, onBack }: SettingsViewProps) => {
  const [notice, setNotice] = useState<Notice | null>(null)
  const [pendingImport, setPendingImport] = useState<ProgressStore | null>(null)
  const [isConfirmingReset, setIsConfirmingReset] = useState(false)

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget
    const file = input.files?.[0]
    if (!file) {
      return
    }
    try {
      const result = parseStoreJson(await file.text())
      setPendingImport(result.ok ? result.store : null)
      setNotice(result.ok ? null : { kind: 'error', text: result.error })
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error)
      setNotice({ kind: 'error', text: `파일을 읽지 못했습니다: ${reason}` })
    }
    input.value = ''
  }

  const confirmImport = (imported: ProgressStore) => {
    setNotice(noticeFor(onImport(imported), '기록을 가져왔습니다.'))
    setPendingImport(null)
  }

  const confirmReset = () => {
    setNotice(noticeFor(onReset(), '기록을 초기화했습니다.'))
    setIsConfirmingReset(false)
  }

  return (
    <main className="screen">
      <header className="bar">
        <h1 className="brand">설정</h1>
        <button type="button" className="button button-quiet" onClick={onBack}>
          뒤로
        </button>
      </header>

      {notice && (
        <p className={notice.kind === 'error' ? 'alert' : 'notice'} role="status">
          {notice.text}
        </p>
      )}

      <section className="setting">
        <h2 className="label">백업</h2>
        <p className="muted">
          복습 기록은 이 기기의 브라우저에만 저장됩니다. 브라우저 데이터를 지우면 함께 사라집니다.
        </p>
        <button
          type="button"
          className="button"
          onClick={() => downloadText(`cs-flashcards-${today}.json`, serializeStore(store))}
        >
          기록 내보내기
        </button>
        {pendingImport ? (
          <>
            <p className="muted">
              파일의 기록 {countCards(pendingImport)}장으로 현재 기록 {countCards(store)}장을 덮어씁니다.
            </p>
            <div className="button-pair">
              <button type="button" className="button" onClick={() => setPendingImport(null)}>
                가져오기 취소
              </button>
              <button
                type="button"
                className="button button-danger"
                onClick={() => confirmImport(pendingImport)}
              >
                덮어쓰기
              </button>
            </div>
          </>
        ) : (
          <label className="field">
            <span>기록 가져오기</span>
            <input type="file" accept="application/json,.json" onChange={handleFile} />
          </label>
        )}
      </section>

      <section className="setting">
        <h2 className="label">초기화</h2>
        {isConfirmingReset ? (
          <div className="button-pair">
            <button type="button" className="button" onClick={() => setIsConfirmingReset(false)}>
              취소
            </button>
            <button type="button" className="button button-danger" onClick={confirmReset}>
              초기화 확인
            </button>
          </div>
        ) : (
          <button type="button" className="button" onClick={() => setIsConfirmingReset(true)}>
            기록 초기화
          </button>
        )}
        <p className="muted">모든 카드의 복습 단계와 연속 일수가 지워지며 되돌릴 수 없습니다.</p>
      </section>
    </main>
  )
}
