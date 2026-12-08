import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { App } from './App'
import type { Card } from './domain/card'
import { createEmptyStore } from './domain/progress'
import { recordReview } from './domain/scheduler'
import { gradeForSwipe } from './features/ReviewView'
import {
  createProgressRepository,
  serializeStore,
  STORAGE_KEY,
  type ProgressRepository,
} from './storage/progressRepository'

const TODAY = '2026-12-08'
const TIME_LIMIT_MS = 30_000

const CARDS: Card[] = [
  {
    id: 'os-001',
    topic: 'os',
    level: 0,
    question: '프로세스와 스레드의 차이는?',
    answer: ['프로세스는 독립된 메모리를 가진다.', '스레드는 메모리를 공유한다.', '공유 때문에 동기화가 필요하다.'],
  },
  {
    id: 'db-001',
    topic: 'db',
    level: 2,
    question: '인덱스가 조회를 빠르게 하는 이유는?',
    answer: ['정렬된 구조라 탐색 범위를 줄인다.', 'B-Tree 높이만큼만 읽는다.', '쓰기는 느려진다.'],
  },
]

const renderApp = (repository: ProgressRepository = createProgressRepository(localStorage)) =>
  render(<App cards={CARDS} repository={repository} getToday={() => TODAY} />)

const readSavedCards = () => JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{"cards":{}}').cards

const button = (name: string) => screen.getByRole('button', { name })

describe('App', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  test('runs a review session and saves the result of each card', async () => {
    const user = userEvent.setup()
    renderApp()
    expect(screen.getByText('복습 0장, 새 카드 2장')).toBeInTheDocument()

    await user.click(button('시작'))
    expect(screen.getByRole('heading', { name: '프로세스와 스레드의 차이는?' })).toBeInTheDocument()
    expect(screen.queryByText('스레드는 메모리를 공유한다.')).not.toBeInTheDocument()
    await user.click(button('답 보기'))
    expect(screen.getByText('스레드는 메모리를 공유한다.')).toBeInTheDocument()
    await user.click(button('맞음'))
    await user.click(button('답 보기'))
    await user.click(button('틀림'))

    expect(screen.getByText('정답률 50%')).toBeInTheDocument()
    expect(screen.getByText('2장 중 1장 통과')).toBeInTheDocument()
    expect(screen.getByText('인덱스가 조회를 빠르게 하는 이유는?')).toBeInTheDocument()
    expect(readSavedCards()['os-001']).toMatchObject({ box: 1, dueDate: '2026-12-09' })
    expect(readSavedCards()['db-001']).toMatchObject({ box: 0, wrongCount: 1 })
  })

  test('shows an empty state once every card for today is done', async () => {
    const user = userEvent.setup()
    renderApp()

    await user.click(button('시작'))
    await user.click(button('답 보기'))
    await user.click(button('맞음'))
    await user.click(button('답 보기'))
    await user.click(button('맞음'))
    await user.click(button('홈으로'))

    expect(screen.getByText(/오늘 볼 카드가 없습니다/)).toBeInTheDocument()
    expect(button('시작')).toBeDisabled()
    expect(screen.getByText('1일')).toBeInTheDocument()
  })

  test('fails a correct answer given after the 30 second limit', () => {
    vi.useFakeTimers()
    renderApp()
    fireEvent.click(button('시작'))
    expect(screen.getByText('남은 시간 30초')).toBeInTheDocument()

    act(() => {
      vi.advanceTimersByTime(TIME_LIMIT_MS)
    })
    expect(screen.getByText('30초 초과')).toBeInTheDocument()
    fireEvent.click(button('답 보기'))
    fireEvent.click(button('맞음'))

    expect(readSavedCards()['os-001']).toMatchObject({ box: 0, timeoutCount: 1, correctCount: 1 })
  })

  test('judges the time limit at the moment the answer is revealed', () => {
    vi.useFakeTimers()
    renderApp()
    fireEvent.click(button('시작'))

    // Clock passes the limit without a timer tick, as in a throttled background tab.
    vi.setSystemTime(Date.now() + TIME_LIMIT_MS)
    fireEvent.click(button('답 보기'))
    fireEvent.click(button('맞음'))

    expect(readSavedCards()['os-001']).toMatchObject({ box: 0, timeoutCount: 1 })
  })

  test('moves focus to the question and then to the revealed answer', async () => {
    const user = userEvent.setup()
    renderApp()

    await user.click(button('시작'))
    expect(screen.getByRole('heading', { name: '프로세스와 스레드의 차이는?' })).toHaveFocus()
    await user.click(button('답 보기'))

    expect(screen.getByRole('list')).toHaveFocus()
  })

  test('undoes the last grade and shows that card again', async () => {
    const user = userEvent.setup()
    renderApp()

    await user.click(button('시작'))
    expect(button('되돌리기')).toBeDisabled()
    await user.click(button('답 보기'))
    await user.click(button('틀림'))
    expect(readSavedCards()['os-001']).toMatchObject({ wrongCount: 1 })
    await user.click(button('되돌리기'))

    expect(screen.getByRole('heading', { name: '프로세스와 스레드의 차이는?' })).toBeInTheDocument()
    expect(screen.getByText('1 / 2')).toBeInTheDocument()
    expect(readSavedCards()).toEqual({})
  })

  test('grades with the arrow keys once the answer is shown', async () => {
    const user = userEvent.setup()
    renderApp()

    await user.click(button('시작'))
    await user.keyboard('{ArrowRight}')
    expect(readSavedCards()).toEqual({})
    await user.click(button('답 보기'))
    await user.keyboard('{ArrowRight}')
    await user.click(button('답 보기'))
    await user.keyboard('{ArrowLeft}')

    expect(screen.getByText('정답률 50%')).toBeInTheDocument()
    expect(readSavedCards()['os-001']).toMatchObject({ box: 1 })
    expect(readSavedCards()['db-001']).toMatchObject({ box: 0, wrongCount: 1 })
  })

  test('keeps graded cards when the session is stopped early', async () => {
    const user = userEvent.setup()
    renderApp()

    await user.click(button('시작'))
    await user.click(button('답 보기'))
    await user.click(button('맞음'))
    await user.click(button('그만하기'))

    expect(screen.getByText('1장 중 1장 통과')).toBeInTheDocument()
    expect(Object.keys(readSavedCards())).toEqual(['os-001'])
  })

  test('returns home when the session is stopped before any card is graded', async () => {
    const user = userEvent.setup()
    renderApp()

    await user.click(button('시작'))
    await user.click(button('그만하기'))

    expect(screen.getByText('복습 0장, 새 카드 2장')).toBeInTheDocument()
  })

  test('narrows the session with level and topic filters', async () => {
    const user = userEvent.setup()
    renderApp()

    await user.click(button('입문'))
    expect(screen.getByText('복습 0장, 새 카드 1장')).toBeInTheDocument()
    await user.selectOptions(screen.getByLabelText('주제'), 'db')

    expect(screen.getByText('이 조건에 맞는 카드가 오늘은 없습니다.')).toBeInTheDocument()
  })

  test('shows an alert when progress cannot be saved', async () => {
    const user = userEvent.setup()
    const repository: ProgressRepository = {
      ...createProgressRepository(localStorage),
      save: () => ({ ok: false, error: '기록을 저장하지 못했습니다: quota exceeded' }),
    }
    renderApp(repository)

    await user.click(button('시작'))
    await user.click(button('답 보기'))
    await user.click(button('맞음'))

    expect(screen.getByRole('alert')).toHaveTextContent('quota exceeded')
  })

  test('reports unreadable progress and recovers after an explicit reset', async () => {
    const user = userEvent.setup()
    localStorage.setItem(STORAGE_KEY, 'not json')
    renderApp()
    expect(screen.getByRole('heading', { name: '기록을 읽지 못했습니다' })).toBeInTheDocument()
    expect(localStorage.getItem(STORAGE_KEY)).toBe('not json')

    await user.click(button('기록을 지우고 새로 시작'))

    expect(screen.getByText('복습 0장, 새 카드 2장')).toBeInTheDocument()
  })
})

describe('gradeForSwipe', () => {
  test.each([
    [120, 0, 'correct'],
    [-120, 0, 'wrong'],
    [20, 800, 'correct'],
    [-20, -800, 'wrong'],
    [40, 100, null],
  ])('offset %i px at %i px/s gives %s', (offsetX, velocityX, expected) => {
    expect(gradeForSwipe(offsetX, velocityX)).toBe(expected)
  })
})

describe('settings', () => {
  const savedStore = recordReview(
    createEmptyStore(),
    'os-001',
    { grade: 'correct', timedOut: false },
    '2026-12-07',
  )

  beforeEach(() => {
    localStorage.clear()
  })

  test('resets progress only after a second confirmation', async () => {
    const user = userEvent.setup()
    localStorage.setItem(STORAGE_KEY, JSON.stringify(savedStore))
    renderApp()

    await user.click(button('설정'))
    await user.click(button('기록 초기화'))
    await user.click(button('취소'))
    expect(localStorage.getItem(STORAGE_KEY)).not.toBeNull()
    await user.click(button('기록 초기화'))
    await user.click(button('초기화 확인'))

    expect(localStorage.getItem(STORAGE_KEY)).toBeNull()
    expect(screen.getByText('기록을 초기화했습니다.')).toBeInTheDocument()
  })

  test('imports an exported progress file', async () => {
    const user = userEvent.setup()
    renderApp()
    const file = new File([serializeStore(savedStore)], 'backup.json', { type: 'application/json' })

    await user.click(button('설정'))
    await user.upload(screen.getByLabelText('기록 가져오기'), file)
    expect(await screen.findByText('파일의 기록 1장으로 현재 기록 0장을 덮어씁니다.')).toBeInTheDocument()
    expect(readSavedCards()).toEqual({})
    await user.click(button('덮어쓰기'))

    expect(screen.getByText('기록을 가져왔습니다.')).toBeInTheDocument()
    expect(readSavedCards()['os-001']).toMatchObject({ box: 1 })
    await user.click(button('뒤로'))
    expect(screen.getByText('복습 1장, 새 카드 1장')).toBeInTheDocument()
  })

  test('does not report success when the imported progress cannot be saved', async () => {
    const user = userEvent.setup()
    const repository: ProgressRepository = {
      ...createProgressRepository(localStorage),
      save: () => ({ ok: false, error: '기록을 저장하지 못했습니다: quota exceeded' }),
      clear: () => ({ ok: false, error: '기록을 지우지 못했습니다: blocked' }),
    }
    renderApp(repository)
    const file = new File([serializeStore(savedStore)], 'backup.json', { type: 'application/json' })

    await user.click(button('설정'))
    await user.upload(screen.getByLabelText('기록 가져오기'), file)
    await user.click(await screen.findByRole('button', { name: '덮어쓰기' }))
    expect(screen.queryByText('기록을 가져왔습니다.')).not.toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('quota exceeded')
    await user.click(button('기록 초기화'))
    await user.click(button('초기화 확인'))

    expect(screen.queryByText('기록을 초기화했습니다.')).not.toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('blocked')
  })

  test('keeps current progress when an import is cancelled', async () => {
    const user = userEvent.setup()
    renderApp()
    const file = new File([serializeStore(savedStore)], 'backup.json', { type: 'application/json' })

    await user.click(button('설정'))
    await user.upload(screen.getByLabelText('기록 가져오기'), file)
    await user.click(await screen.findByRole('button', { name: '가져오기 취소' }))

    expect(readSavedCards()).toEqual({})
    expect(screen.getByLabelText('기록 가져오기')).toBeInTheDocument()
  })

  test('rejects an import file with the wrong shape and keeps current progress', async () => {
    const user = userEvent.setup()
    localStorage.setItem(STORAGE_KEY, JSON.stringify(savedStore))
    renderApp()
    const file = new File(['{"version":2}'], 'broken.json', { type: 'application/json' })

    await user.click(button('설정'))
    await user.upload(screen.getByLabelText('기록 가져오기'), file)

    expect(await screen.findByText(/기록 형식이 맞지 않습니다/)).toBeInTheDocument()
    expect(readSavedCards()['os-001']).toMatchObject({ box: 1 })
  })

  test('exports progress as a dated JSON download', async () => {
    const user = userEvent.setup()
    const createObjectURL = vi.fn((_blob: Blob) => 'blob:progress')
    const revokeObjectURL = vi.fn()
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL, revokeObjectURL }))
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    localStorage.setItem(STORAGE_KEY, JSON.stringify(savedStore))
    renderApp()

    await user.click(button('설정'))
    await user.click(button('기록 내보내기'))

    const blob = createObjectURL.mock.calls[0]?.[0]
    expect(click).toHaveBeenCalledOnce()
    expect(await blob?.text()).toBe(serializeStore(savedStore))
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:progress')
    click.mockRestore()
    vi.unstubAllGlobals()
  })
})
