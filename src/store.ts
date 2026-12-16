import type { Data, Day, Exercise, SetLog } from './engine/types'

const KEY = 'notch'
export const emptyData = (): Data => ({
  version: 1,
  exercises: {},
  week: Array.from({ length: 7 }, () => ({ name: '', exercises: [] })),
  log: [],
})

export function load(s: Storage = localStorage): Data {
  const raw = s.getItem(KEY)
  return raw ? JSON.parse(raw) : emptyData()
}
export const save = (d: Data, s: Storage = localStorage) => s.setItem(KEY, JSON.stringify(d))

export function logSet(d: Data, date: string, exercise: string, set: SetLog): Data {
  const i = d.log.findIndex(e => e.date === date && e.exercise === exercise)
  if (i < 0) return { ...d, log: [...d.log, { date, exercise, sets: [set] }] }
  return { ...d, log: d.log.map((e, j) => (j === i ? { ...e, sets: [...e.sets, set] } : e)) }
}

export const editSet = (d: Data, date: string, exercise: string, index: number, set: SetLog): Data => ({
  ...d,
  log: d.log.map(e =>
    e.date === date && e.exercise === exercise ? { ...e, sets: e.sets.map((s, k) => (k === index ? set : s)) } : e,
  ),
})

export const putExercise = (d: Data, ex: Exercise): Data => ({ ...d, exercises: { ...d.exercises, [ex.id]: ex } })
export const putDay = (d: Data, weekday: number, day: Day): Data => ({
  ...d,
  week: d.week.map((x, i) => (i === weekday ? day : x)),
})
