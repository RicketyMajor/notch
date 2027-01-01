import type { Exercise, State } from './types'

export const WEEKDAYS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']
// '2026-12-03' → 'jue, 3 dic'
export const shortDate = (date: string) =>
  new Date(`${date}T12:00`).toLocaleDateString('es-CL', { weekday: 'short', day: 'numeric', month: 'short' })
export const fmt = (n: number) => n.toLocaleString('es-CL', { maximumFractionDigits: 2 })

export function methodLabel(ex: Exercise, s: State): string {
  const m = ex.method
  if (m.kind === 'double') return m.rmin === m.rmax ? `${m.rmax} reps` : `${m.rmin}–${m.rmax}`
  if (m.kind === 'bilbo') return `Bilbo · más de ${m.threshold}`
  return `Tarraco · escalón ${(s.step ?? 0) + 1}/${m.steps.length}`
}

export function verdictText(s: State): string {
  const next = `${fmt(s.weight)} kg × ${s.reps}`
  if (s.verdict === 'up') return `Logrado → próxima vez ${next}`
  if (s.verdict === 'pr') return `¡PR! Nuevo ciclo: ${next}`
  if (s.verdict === 'cycle-end') return `Fin de ciclo Bilbo → vuelves a ${fmt(s.weight)} kg`
  return `Repites ${next}`
}

// Los teclados en español escriben "62,5"; un <input type="number"> lo dejaría vacío y se guardaría 0 kg.
export function parseNum(s: string): number | null {
  const t = s.trim().replace(',', '.')
  const n = Number(t)
  return t !== '' && Number.isFinite(n) && n >= 0 ? n : null
}
