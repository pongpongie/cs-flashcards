import { useEffect, useState } from 'react'

const MS_PER_SECOND = 1000
const TICK_MS = 250

/**
 * Seconds left of `totalSeconds`, counted from the `startedAt` timestamp.
 * Uses wall-clock time so a throttled background tab does not slow the countdown.
 * The value is for display: decide pass or fail from the clock at the moment of the action.
 */
export const useCountdown = (totalSeconds: number, startedAt: number, isRunning: boolean): number => {
  const [remaining, setRemaining] = useState(totalSeconds)

  useEffect(() => {
    if (!isRunning) {
      return
    }
    const timerId = window.setInterval(() => {
      const elapsedSeconds = Math.floor((Date.now() - startedAt) / MS_PER_SECOND)
      setRemaining(Math.max(0, totalSeconds - elapsedSeconds))
    }, TICK_MS)
    return () => window.clearInterval(timerId)
  }, [isRunning, startedAt, totalSeconds])

  return remaining
}
