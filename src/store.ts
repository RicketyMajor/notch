import type { Data } from './engine/types'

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
