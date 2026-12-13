import type { Weekday } from './types'

const pad = (n: number) => String(n).padStart(2, '0')
export const isoDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
// ponytail: corte fijo a las 04:00; un cambio de horario lo corre una hora esa noche
export const trainingDate = (now: Date) => isoDate(new Date(now.getTime() - 4 * 3600_000))
export const weekdayOf = (date: string) => new Date(`${date}T12:00`).getDay() as Weekday
export function addDays(date: string, n: number) {
  const d = new Date(`${date}T12:00`)
  d.setDate(d.getDate() + n)
  return isoDate(d)
}
