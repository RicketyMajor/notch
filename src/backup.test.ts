import { expect, it } from 'vitest'
import { parseBackup, serialize } from './backup'
import { emptyData, logSet } from './store'

it('round-trips', () => {
  const d = logSet(emptyData(), '2026-12-07', 'a', { weight: 60, reps: 12 })
  expect(parseBackup(serialize(d))).toEqual(d)
})

it('rejects what is not a notch backup', () => {
  expect(() => parseBackup('{')).toThrow('no es JSON')
  expect(() => parseBackup('null')).toThrow('No es un respaldo de notch')
  expect(() => parseBackup('{"version":2}')).toThrow('No es un respaldo de notch')
  expect(() => parseBackup(JSON.stringify({ ...emptyData(), week: [] }))).toThrow('No es un respaldo de notch')
})
