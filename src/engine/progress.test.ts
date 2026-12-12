import { describe, expect, it } from 'vitest'
import { progress } from './progress'
import { DEFAULT_METHODS, type Exercise, type LogEntry, type Method } from './types'

const ex = (method: Method, weight: number, step?: number): Exercise => ({
  id: 'e', name: 'Press banca', method, sets: 3, rest: 120, start: { date: '2026-12-01', weight, step },
})
const at = (date: string, weight: number, ...reps: number[]): LogEntry => ({
  date, exercise: 'e', sets: reps.map(r => ({ weight, reps: r })),
})

describe('double progression', () => {
  const dbl = ex(DEFAULT_METHODS.double, 60)

  it('targets the start weight at rmax when there is no log', () => {
    expect(progress(dbl, [])).toEqual({ weight: 60, reps: 12, sets: 3, reference: [], verdict: undefined })
  })

  it('adds inc when every set reaches rmax', () => {
    const s = progress(dbl, [at('2026-12-01', 60, 12, 12, 12)])
    expect(s).toMatchObject({ weight: 62.5, reps: 12, verdict: 'up', reference: [] })
  })

  it('repeats the weight and keeps the reps as reference when a set falls short', () => {
    const s = progress(dbl, [at('2026-12-01', 60, 12, 12, 11)])
    expect(s).toMatchObject({ weight: 60, reps: 12, verdict: 'repeat', reference: [12, 12, 11] })
  })

  it('treats linear progression as rmin === rmax', () => {
    const lin = ex({ kind: 'double', rmin: 10, rmax: 10, inc: 2.5 }, 40)
    expect(progress(lin, [at('2026-12-01', 40, 10, 10, 10)]).weight).toBe(42.5)
  })

  it('never advances on a partial and merges the reference set by set', () => {
    const s = progress(dbl, [at('2026-12-01', 60, 10, 9, 8), at('2026-12-08', 60, 11, 10)])
    expect(s).toMatchObject({ weight: 60, verdict: undefined, reference: [11, 10, 8] })
  })

  it('does not advance on a partial even if the done sets hit rmax', () => {
    expect(progress(dbl, [at('2026-12-01', 60, 12, 12)]).weight).toBe(60)
  })

  it('ignores other exercises, empty entries and entries before start, and sorts by date', () => {
    const log = [
      at('2026-12-08', 62.5, 12, 12, 12),
      { date: '2026-12-01', exercise: 'other', sets: [{ weight: 99, reps: 1 }] },
      at('2026-11-20', 60, 12, 12, 12),
      { date: '2026-12-03', exercise: 'e', sets: [] },
      at('2026-12-01', 60, 12, 12, 12),
    ]
    expect(progress(dbl, log).weight).toBe(65)
  })

  it('follows the weight actually lifted (last set) and resets the reference', () => {
    const s = progress(dbl, [at('2026-12-01', 60, 9, 9, 9), at('2026-12-08', 62.5, 10, 10, 10)])
    expect(s).toMatchObject({ weight: 62.5, verdict: 'repeat', reference: [10, 10, 10] })
  })

  it('recomputes everything after a corrected set', () => {
    const before = [at('2026-12-01', 60, 12, 12, 12)]
    const fixed = [at('2026-12-01', 60, 12, 12, 11)]
    expect(progress(dbl, before).weight).toBe(62.5)
    expect(progress(dbl, fixed).weight).toBe(60)
  })
})

describe('tarraco', () => {
  const tar = ex(DEFAULT_METHODS.tarraco, 60)

  it('starts at step 0: 12 reps x 3 sets at the base', () => {
    expect(progress(tar, [])).toMatchObject({ weight: 60, reps: 12, sets: 3, step: 0 })
  })

  it('moves to the next step, +stepInc, when the step is complete', () => {
    expect(progress(tar, [at('2026-12-01', 60, 12, 12, 12)]))
      .toMatchObject({ weight: 70, reps: 8, sets: 3, step: 1, verdict: 'up' })
  })

  it('repeats the step when a set falls short', () => {
    expect(progress(tar, [at('2026-12-01', 60, 12, 12, 10)]))
      .toMatchObject({ weight: 60, reps: 12, step: 0, verdict: 'repeat', reference: [12, 12, 10] })
  })

  it('starts at the given step', () => {
    expect(progress(ex(DEFAULT_METHODS.tarraco, 80, 2), [])).toMatchObject({ weight: 80, reps: 5, sets: 3, step: 2 })
  })

  it('after the PR restarts the cycle at base + cycleInc', () => {
    const pr = ex(DEFAULT_METHODS.tarraco, 100, 4)
    expect(progress(pr, [])).toMatchObject({ weight: 100, reps: 1, sets: 1, step: 4 })
    expect(progress(pr, [at('2026-12-01', 100, 1)]))
      .toMatchObject({ weight: 65, reps: 12, sets: 3, step: 0, verdict: 'pr' })
  })

  it('walks a whole cycle', () => {
    const log = [
      at('2026-12-01', 60, 12, 12, 12), at('2026-12-08', 70, 8, 8, 8), at('2026-12-15', 80, 5, 5, 5),
      at('2026-12-22', 90, 2, 2, 2), at('2026-12-29', 100, 1),
    ]
    expect(progress(tar, log)).toMatchObject({ weight: 65, reps: 12, step: 0, verdict: 'pr' })
  })

  it('clamps a start step beyond the steps list', () => {
    expect(progress(ex(DEFAULT_METHODS.tarraco, 100, 9), []).step).toBe(4)
  })
})

describe('bilbo', () => {
  const bil = ex(DEFAULT_METHODS.bilbo, 50)

  it('is one set aiming above the threshold', () => {
    expect(progress(bil, [])).toMatchObject({ weight: 50, reps: 16, sets: 1 })
  })

  it('adds inc while reps stay above the threshold', () => {
    expect(progress(bil, [at('2026-12-01', 50, 20)])).toMatchObject({ weight: 52.5, verdict: 'up' })
  })

  it('ends the cycle at the threshold and goes back to the start weight', () => {
    const log = [at('2026-12-01', 50, 20), at('2026-12-04', 52.5, 15)]
    expect(progress(bil, log)).toMatchObject({ weight: 50, verdict: 'cycle-end', reference: [] })
  })
})
