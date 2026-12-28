import { describe, expect, it } from 'vitest'
import { parseBackup, serialize } from './backup'
import { DEFAULT_METHODS, type Data } from './engine/types'
import { emptyData, logSet, putDay, putExercise } from './store'

const real = (): Data => {
  const ex = { id: 'a', name: 'Sentadilla', method: DEFAULT_METHODS.tarraco, sets: 3, rest: 180, start: { date: '2026-12-01', weight: 80, step: 2 } }
  return logSet(putDay(putExercise(emptyData(), ex), 1, { name: 'Pierna', exercises: ['a'] }), '2026-12-07', 'a', { weight: 80, reps: 5 })
}

it('round-trips real data', () => {
  const d = real()
  expect(parseBackup(serialize(d))).toEqual(d)
})

describe('rejects what is not a notch backup', () => {
  it('rejects non-JSON', () => expect(() => parseBackup('{')).toThrow('no es JSON'))

  const bad: [string, (d: any) => void][] = [
    ['null', d => Object.keys(d).forEach(k => delete d[k])],
    ['other version', d => { d.version = 2 }],
    ['short week', d => { d.week = [] }],
    ['null day', d => { d.week[0] = null }],
    ['unknown id in a day', d => { d.week[1].exercises.push('ghost') }],
    ['inherited key as id', d => { d.week[1].exercises.push('toString') }],
    ['key differs from id', d => { d.exercises.b = { ...d.exercises.a, id: 'c' } }],
    ['unknown method', d => { d.exercises.a.method = { kind: 'soviet' } }],
    ['empty tarraco steps', d => { d.exercises.a.method = { ...d.exercises.a.method, steps: [] } }],
    ['zero-set step', d => { d.exercises.a.method = { ...d.exercises.a.method, steps: [{ reps: 8, sets: 0 }] } }],
    ['negative step', d => { d.exercises.a.start.step = -1 }],
    ['step out of range', d => { d.exercises.a.start.step = 5 }],
    ['weight as text', d => { d.exercises.a.start.weight = '60' }],
    ['zero sets', d => { d.exercises.a.sets = 0 }],
    ['date without zeros', d => { d.log[0].date = '2026-12-7' }],
    ['null log entry', d => { d.log.push(null) }],
    ['entry without sets', d => { d.log[0].sets = [] }],
    ['entry of unknown exercise', d => { d.log[0].exercise = 'ghost' }],
    ['null weight in a set', d => { d.log[0].sets[0].weight = null }],
    ['fractional reps', d => { d.log[0].sets[0].reps = 1.5 }],
    ['duplicated day entry', d => { d.log.push(structuredClone(d.log[0])) }],
  ]
  it.each(bad)('rejects %s', (_, spoil) => {
    const d: any = structuredClone(real())
    spoil(d)
    expect(() => parseBackup(JSON.stringify(d))).toThrow('No es un respaldo de notch')
  })
})
