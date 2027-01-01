import { expect, it } from 'vitest'
import { fmt, methodLabel, parseNum, shortDate, verdictText } from './text'
import { DEFAULT_METHODS, type Exercise } from './types'

const tar: Exercise = {
  id: 't', name: 'T', method: DEFAULT_METHODS.tarraco, sets: 3, rest: 120, start: { date: '2026-12-01', weight: 60 },
}

it('formats kg the Chilean way', () => expect(fmt(62.5)).toBe('62,5'))

it('labels methods', () => {
  expect(methodLabel(tar, { weight: 70, reps: 8, sets: 3, step: 1, reference: [] })).toBe('Tarraco · escalón 2/5')
  expect(methodLabel({ ...tar, method: DEFAULT_METHODS.double }, { weight: 1, reps: 12, sets: 3, reference: [] })).toBe('8–12')
  expect(methodLabel({ ...tar, method: { kind: 'double', rmin: 10, rmax: 10, inc: 2.5 } }, { weight: 1, reps: 10, sets: 3, reference: [] })).toBe('10 reps')
  expect(methodLabel({ ...tar, method: DEFAULT_METHODS.bilbo }, { weight: 1, reps: 16, sets: 1, reference: [] })).toBe('Bilbo · más de 15')
})

it('words each verdict', () => {
  const s = { weight: 70, reps: 8, sets: 3, reference: [] }
  expect(verdictText({ ...s, verdict: 'up' })).toBe('Logrado → próxima vez 70 kg × 8')
  expect(verdictText({ ...s, verdict: 'repeat' })).toBe('Repites 70 kg × 8')
  expect(verdictText({ ...s, verdict: 'pr' })).toBe('¡PR! Nuevo ciclo: 70 kg × 8')
  expect(verdictText({ ...s, verdict: 'cycle-end' })).toBe('Fin de ciclo Bilbo → vuelves a 70 kg')
})

it('reads numbers typed with a comma or a dot, and rejects the rest', () => {
  expect(parseNum('62,5')).toBe(62.5)
  expect(parseNum(' 60.5 ')).toBe(60.5)
  expect(parseNum('80')).toBe(80)
  expect(parseNum('')).toBeNull()
  expect(parseNum('6x')).toBeNull()
  expect(parseNum('-5')).toBeNull()
})

it('shows dates short, in Spanish', () => expect(shortDate('2026-12-03')).toBe('jue, 3 dic'))
