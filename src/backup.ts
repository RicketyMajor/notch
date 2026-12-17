import type { Data } from './engine/types'

export const serialize = (d: Data) => JSON.stringify(d, null, 2)

export function parseBackup(text: string): Data {
  let d: any
  try {
    d = JSON.parse(text)
  } catch {
    throw new Error('El archivo no es JSON')
  }
  const ok =
    d?.version === 1 &&
    d.exercises && typeof d.exercises === 'object' &&
    Array.isArray(d.week) && d.week.length === 7 &&
    Array.isArray(d.log)
  if (!ok) throw new Error('No es un respaldo de notch')
  return d as Data
}
