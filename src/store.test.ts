import { expect, it } from 'vitest'
import { emptyData, load, save } from './store'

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
