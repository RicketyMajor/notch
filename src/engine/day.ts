import { progress } from './progress'
import type { Data, Day, Exercise, LogEntry, Weekday } from './types'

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

export function nextTrainingDay(data: Data, date: string): { date: string; day: Day } | null {
  for (let i = 1; i <= 7; i++) {
    const d = addDays(date, i)
    const day = data.week[weekdayOf(d)]
    if (day.exercises.length) return { date: d, day }
  }
  return null
}

export const entryOf = (log: LogEntry[], date: string, id: string) =>
  log.find(e => e.date === date && e.exercise === id)

export const todayTarget = (ex: Exercise, log: LogEntry[], date: string) =>
  progress(ex, log.filter(e => e.date < date))

export const isDone = (data: Data, date: string, id: string) =>
  (entryOf(data.log, date, id)?.sets.length ?? 0) >= todayTarget(data.exercises[id], data.log, date).sets

export const currentExercise = (data: Data, date: string, order: string[]) =>
  order.find(id => !isDone(data, date, id)) ?? null
