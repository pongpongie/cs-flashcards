import { StrictMode, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css'
import './styles.css'
import { App } from './App'
import { loadCards } from './data/cards'
import { ALERT, APP_SHELL } from './features/ui'
import { createProgressRepository } from './storage/progressRepository'

const container = document.getElementById('root')
if (!container) {
  throw new Error('root element is missing from index.html')
}

const renderContent = (): ReactNode => {
  try {
    return <App cards={loadCards()} repository={createProgressRepository(window.localStorage)} />
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error)
    return (
      <div className={APP_SHELL}>
        <p className={ALERT} role="alert">
          카드 데이터를 읽지 못했습니다: {reason}
        </p>
      </div>
    )
  }
}

createRoot(container).render(<StrictMode>{renderContent()}</StrictMode>)
