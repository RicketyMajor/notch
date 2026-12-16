import { expect, it } from 'vitest'
import { DEFAULT_METHODS } from './engine/types'
import { editSet, emptyData, load, logSet, putDay, putExercise, save } from './store'

const mem = () => {
  const m = new Map<string, string>()
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) } as Storage
}

it('loads empty data the first time and round-trips', () => {
  const s = mem()
  expect(load(s)).toEqual(emptyData())
  const d = emptyData()
  d.week[1] = { name: 'Pecho', exercises: ['a'] }
  save(d, s)
  expect(load(s)).toEqual(d)
})

it('logs sets into one entry per exercise and day, without mutating', () => {
  const d0 = emptyData()
  const d1 = logSet(d0, '2026-12-07', 'a', { weight: 60, reps: 12 })
  const d2 = logSet(d1, '2026-12-07', 'a', { weight: 60, reps: 11 })
  const d3 = logSet(d2, '2026-12-07', 'b', { weight: 30, reps: 10 })
  expect(d0.log).toEqual([])
  expect(d1.log[0].sets).toHaveLength(1)
  expect(d3.log).toEqual([
    { date: '2026-12-07', exercise: 'a', sets: [{ weight: 60, reps: 12 }, { weight: 60, reps: 11 }] },
    { date: '2026-12-07', exercise: 'b', sets: [{ weight: 30, reps: 10 }] },
  ])
})

it('corrects one set', () => {
  const d = logSet(logSet(emptyData(), '2026-12-07', 'a', { weight: 60, reps: 12 }), '2026-12-07', 'a', { weight: 60, reps: 11 })
  const fixed = editSet(d, '2026-12-07', 'a', 1, { weight: 60, reps: 12 })
  expect(fixed.log[0].sets).toEqual([{ weight: 60, reps: 12 }, { weight: 60, reps: 12 }])
  expect(d.log[0].sets[1].reps).toBe(11)
})

it('puts exercises and days without mutating', () => {
  const d0 = emptyData()
  const ex = { id: 'a', name: 'A', method: DEFAULT_METHODS.double, sets: 3, rest: 60, start: { date: '2026-12-01', weight: 20 } }
  const d1 = putDay(putExercise(d0, ex), 1, { name: 'Pecho', exercises: ['a'] })
  expect(d1.exercises.a).toBe(ex)
  expect(d1.week[1]).toEqual({ name: 'Pecho', exercises: ['a'] })
  expect(d1.week[2]).toBe(d0.week[2])
  expect(d0).toEqual(emptyData())
})
