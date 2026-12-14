import type { Exercise, State } from './types'

export const WEEKDAYS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']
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
