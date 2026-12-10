import type { Exercise, LogEntry, State, Target, Verdict } from './types'

export function target(ex: Exercise, weight: number, step: number): Target {
  const m = ex.method
  if (m.kind === 'double') return { weight, reps: m.rmax, sets: ex.sets }
  if (m.kind === 'bilbo') return { weight, reps: m.threshold + 1, sets: 1 }
  return { weight, reps: m.steps[step].reps, sets: m.steps[step].sets, step }
}

function mergeMax(ref: (number | null)[], reps: number[]): (number | null)[] {
  const out = [...ref]
  reps.forEach((r, i) => {
    out[i] = Math.max(out[i] ?? r, r)
  })
  return out
}

export function progress(ex: Exercise, log: LogEntry[]): State {
  const m = ex.method
  let weight = ex.start.weight
  let step = m.kind === 'tarraco' ? (ex.start.step ?? 0) : 0
  let reference: (number | null)[] = []
  let verdict: Verdict | undefined
  const entries = log
    .filter(e => e.exercise === ex.id && e.date >= ex.start.date && e.sets.length > 0)
    .sort((a, b) => a.date.localeCompare(b.date))
  for (const e of entries) {
    const real = e.sets[e.sets.length - 1].weight
    if (real !== weight) {
      weight = real
      reference = []
    }
    const t = target(ex, weight, step)
    const reps = e.sets.map(s => s.reps)
    verdict = undefined
    if (reps.length < t.sets) {
      reference = mergeMax(reference, reps)
      continue
    }
    if (!reps.slice(0, t.sets).every(r => r >= t.reps)) {
      reference = reps
      verdict = 'repeat'
      continue
    }
    reference = []
    verdict = 'up'
    if (m.kind !== 'tarraco') weight += m.inc
    else {
      step++
      weight += m.stepInc
    }
  }
  return { ...target(ex, weight, step), reference, verdict }
}
