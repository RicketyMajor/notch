import { describe, expect, it } from 'vitest'
import { addDays, currentExercise, nextTrainingDay, todayTarget, trainingDate, weekdayOf } from './day'
import { DEFAULT_METHODS, type Data } from './types'

const data = (): Data => ({
  version: 1,
  exercises: {
    a: { id: 'a', name: 'A', method: DEFAULT_METHODS.double, sets: 3, rest: 60, start: { date: '2026-12-01', weight: 20 } },
    b: { id: 'b', name: 'B', method: DEFAULT_METHODS.double, sets: 2, rest: 60, start: { date: '2026-12-01', weight: 20 } },
  },
  week: Array.from({ length: 7 }, (_, i) => ({
    name: i === 1 ? 'Pecho' : i === 3 ? 'Pierna' : '',
    exercises: i === 1 ? ['a', 'b'] : i === 3 ? ['b'] : [],
  })),
  log: [],
})

describe('dates', () => {
  it('counts 01:30 as the previous training day', () => {
    expect(trainingDate(new Date(2026, 11, 8, 1, 30))).toBe('2026-12-07')
    expect(trainingDate(new Date(2026, 11, 8, 4, 30))).toBe('2026-12-08')
  })
  it('knows the weekday and adds days across months', () => {
    expect(weekdayOf('2026-12-07')).toBe(1) // lunes
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02')
  })
  it('finds the next day with exercises', () => {
    expect(nextTrainingDay(data(), '2026-12-07')).toEqual({ date: '2026-12-09', day: data().week[3] })
    expect(nextTrainingDay({ ...data(), week: data().week.map(d => ({ ...d, exercises: [] })) }, '2026-12-07')).toBeNull()
  })
})

describe('queue', () => {
  const sets = (n: number) => Array.from({ length: n }, () => ({ weight: 20, reps: 12 }))

  it('current is the first exercise in order not done today', () => {
    const d = data()
    expect(currentExercise(d, '2026-12-07', ['a', 'b'])).toBe('a')
    d.log.push({ date: '2026-12-07', exercise: 'a', sets: sets(3) })
    expect(currentExercise(d, '2026-12-07', ['a', 'b'])).toBe('b')
    expect(currentExercise(d, '2026-12-07', ['b', 'a'])).toBe('b')
    d.log.push({ date: '2026-12-07', exercise: 'b', sets: sets(2) })
    expect(currentExercise(d, '2026-12-07', ['a', 'b'])).toBeNull()
  })

  it('a partial exercise is still current', () => {
    const d = data()
    d.log.push({ date: '2026-12-07', exercise: 'a', sets: sets(2) })
    expect(currentExercise(d, '2026-12-07', ['a', 'b'])).toBe('a')
  })

  it("today's target ignores today's own sets", () => {
    const d = data()
    d.log.push({ date: '2026-12-07', exercise: 'a', sets: sets(3) })
    expect(todayTarget(d.exercises.a, d.log, '2026-12-07').weight).toBe(20)
    expect(todayTarget(d.exercises.a, d.log, '2026-12-08').weight).toBe(22.5)
  })
})
