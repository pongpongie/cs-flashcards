/** Local calendar date as YYYY-MM-DD. String comparison matches date order. */
export type DateKey = string

export const DATE_KEY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/

const pad = (value: number): string => String(value).padStart(2, '0')

export const toDateKey = (date: Date): DateKey =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

export const addDays = (key: DateKey, days: number): DateKey => {
  const match = DATE_KEY_PATTERN.exec(key)
  if (!match) {
    throw new Error(`invalid date key: ${key}`)
  }
  const [, year, month, day] = match
  return toDateKey(new Date(Number(year), Number(month) - 1, Number(day) + days))
}
