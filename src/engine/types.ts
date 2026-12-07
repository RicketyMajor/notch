export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6
export type SetLog = { weight: number; reps: number }
export type LogEntry = { date: string; exercise: string; sets: SetLog[] }
export type Step = { reps: number; sets: number }
export type Method =
  | { kind: 'double'; rmin: number; rmax: number; inc: number }
  | { kind: 'tarraco'; steps: Step[]; stepInc: number; cycleInc: number }
  | { kind: 'bilbo'; inc: number; threshold: number }
export type Exercise = {
  id: string
  name: string
  method: Method
  sets: number // series por sesión (double); tarraco usa las de su escalón; bilbo = 1
  rest: number // segundos
  start: { date: string; weight: number; step?: number }
}
export type Day = { name: string; exercises: string[] }
export type Data = { version: 1; exercises: Record<string, Exercise>; week: Day[]; log: LogEntry[] }
export type Verdict = 'up' | 'repeat' | 'pr' | 'cycle-end'
export type Target = { weight: number; reps: number; sets: number; step?: number }
export type State = Target & { reference: (number | null)[]; verdict?: Verdict }

export const DEFAULT_METHODS = {
  double: { kind: 'double', rmin: 8, rmax: 12, inc: 2.5 },
  tarraco: {
    kind: 'tarraco',
    steps: [
      { reps: 12, sets: 3 },
      { reps: 8, sets: 3 },
      { reps: 5, sets: 3 },
      { reps: 2, sets: 3 },
      { reps: 1, sets: 1 },
    ],
    stepInc: 10,
    cycleInc: 5,
  },
  bilbo: { kind: 'bilbo', inc: 2.5, threshold: 15 },
} satisfies Record<Method['kind'], Method>
