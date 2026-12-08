import { useState, type ChangeEvent } from 'react'
import type { DateKey } from '../domain/dates'
import type { ProgressStore } from '../domain/progress'
import { parseStoreJson, serializeStore, type SaveResult } from '../storage/progressRepository'
import {
  ALERT,
  Bar,
  Button,
  BUTTON_PAIR,
  FIELD,
  FIELD_CONTROL,
  LABEL,
  MUTED,
  NOTICE,
  Screen,
  SECTION,
} from './ui'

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
    <Screen>
      <Bar>
        <h1 className="font-[650]">설정</h1>
        <Button variant="quiet" onClick={onBack}>
          뒤로
        </Button>
      </Bar>

      {notice && (
        <p className={notice.kind === 'error' ? ALERT : NOTICE} role="status">
          {notice.text}
        </p>
      )}

      <section className={SECTION}>
        <h2 className={LABEL}>백업</h2>
        <p className={MUTED}>
          복습 기록은 이 기기의 브라우저에만 저장됩니다. 브라우저 데이터를 지우면 함께 사라집니다.
        </p>
        <Button onClick={() => downloadText(`cs-flashcards-${today}.json`, serializeStore(store))}>
          기록 내보내기
        </Button>
        {pendingImport ? (
          <>
            <p className={MUTED}>
              파일의 기록 {countCards(pendingImport)}장으로 현재 기록 {countCards(store)}장을 덮어씁니다.
            </p>
            <div className={BUTTON_PAIR}>
              <Button onClick={() => setPendingImport(null)}>가져오기 취소</Button>
              <Button variant="danger" onClick={() => confirmImport(pendingImport)}>
                덮어쓰기
              </Button>
            </div>
          </>
        ) : (
          <label className={FIELD}>
            <span>기록 가져오기</span>
            <input
              type="file"
              accept="application/json,.json"
              className={FIELD_CONTROL}
              onChange={handleFile}
            />
          </label>
        )}
      </section>

      <section className={SECTION}>
        <h2 className={LABEL}>초기화</h2>
        {isConfirmingReset ? (
          <div className={BUTTON_PAIR}>
            <Button onClick={() => setIsConfirmingReset(false)}>취소</Button>
            <Button variant="danger" onClick={confirmReset}>
              초기화 확인
            </Button>
          </div>
        ) : (
          <Button onClick={() => setIsConfirmingReset(true)}>기록 초기화</Button>
        )}
        <p className={MUTED}>모든 카드의 복습 단계와 연속 일수가 지워지며 되돌릴 수 없습니다.</p>
      </section>
    </Screen>
  )
}
