import type { Data, Exercise } from './engine/types'

export const serialize = (d: Data) => JSON.stringify(d, null, 2)

const isDate = (s: unknown) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s)
const num = (n: unknown) => typeof n === 'number' && Number.isFinite(n) && n >= 0
const int = (n: unknown, min: number): n is number => Number.isInteger(n) && (n as number) >= min

function validMethod(m: any): boolean {
  if (m?.kind === 'double') return int(m.rmin, 1) && int(m.rmax, m.rmin) && num(m.inc)
  if (m?.kind === 'bilbo') return num(m.inc) && int(m.threshold, 1)
  if (m?.kind === 'tarraco')
    return Array.isArray(m.steps) && m.steps.length > 0 && m.steps.every((s: any) => int(s?.reps, 1) && int(s?.sets, 1))
      && num(m.stepInc) && num(m.cycleInc)
  return false
}

// También la usa la ficha de ejercicio para no guardar algo que el motor no puede recorrer.
export function validExercise(ex: any): ex is Exercise {
  return typeof ex?.id === 'string' && typeof ex.name === 'string' && ex.name.trim() !== ''
    && validMethod(ex.method) && int(ex.sets, 1) && num(ex.rest)
    && isDate(ex.start?.date) && num(ex.start.weight)
    && (ex.start.step === undefined || (ex.method.kind === 'tarraco' && int(ex.start.step, 0) && ex.start.step < ex.method.steps.length))
}

// Frontera de confianza: un archivo aceptado aquí tiene que poder recorrerse sin caerse.
export function parseBackup(text: string): Data {
  let d: any
  try {
    d = JSON.parse(text)
  } catch {
    throw new Error('El archivo no es JSON')
  }
  const known = (id: unknown) => typeof id === 'string' && Object.hasOwn(d.exercises, id)
  const ok =
    d?.version === 1 &&
    d.exercises && typeof d.exercises === 'object' && !Array.isArray(d.exercises) &&
    Object.entries(d.exercises).every(([k, ex]: [string, any]) => validExercise(ex) && ex.id === k) &&
    Array.isArray(d.week) && d.week.length === 7 &&
    d.week.every((day: any) => typeof day?.name === 'string' && Array.isArray(day.exercises) && day.exercises.every(known)) &&
    Array.isArray(d.log) &&
    d.log.every((e: any) => isDate(e?.date) && known(e.exercise) && Array.isArray(e.sets) && e.sets.length > 0
      && e.sets.every((s: any) => num(s?.weight) && int(s?.reps, 0))) &&
    new Set(d.log.map((e: any) => `${e.date}|${e.exercise}`)).size === d.log.length
  if (!ok) throw new Error('No es un respaldo de notch')
  return d as Data
}
