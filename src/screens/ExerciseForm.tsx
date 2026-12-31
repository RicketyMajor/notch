import { useState } from 'preact/hooks'
import { addDays, entryOf, todayTarget } from '../engine/day'
import { fmt, parseNum } from '../engine/text'
import { validExercise } from '../backup'
import { DEFAULT_METHODS, type Data, type Exercise, type Method, type Step } from '../engine/types'

type Props = { data: Data; date: string; id: string | null; onDone: (ex: Exercise | null) => void }

const parseSteps = (s: string): Step[] =>
  [...s.matchAll(/(\d+)\s*[x×]\s*(\d+)/g)].map(m => ({ reps: Number(m[1]), sets: Number(m[2]) }))
const showSteps = (st: Step[]) => st.map(s => `${s.reps}×${s.sets}`).join(', ')

export function ExerciseForm({ data, date, id, onDone }: Props) {
  const orig = id ? data.exercises[id] : null
  const cur = orig ? todayTarget(orig, data.log, date) : null // posición actual según el historial
  const [ex, setEx] = useState<Exercise>(
    () =>
      orig ?? {
        id: crypto.randomUUID(), name: '', method: DEFAULT_METHODS.double, sets: 3, rest: 120, start: { date, weight: 20 },
      },
  )
  const [pos, setPos] = useState({ weight: cur?.weight ?? ex.start.weight, step: cur?.step ?? 0 })
  const m = ex.method
  const setM = (p: Partial<Method>) => setEx({ ...ex, method: { ...m, ...p } as Method })
  const num = (label: string, v: number, on: (n: number) => void) => (
    <label>
      {label}
      <input
        type="text"
        inputMode="decimal"
        value={fmt(v)}
        onChange={e => {
          const n = parseNum(e.currentTarget.value)
          if (n !== null) on(n)
        }}
      />
    </label>
  )

  // Cambiar posición, método o series reinicia el punto de partida; el log anterior queda como historial.
  // Si hoy ya hubo series de este ejercicio, el nuevo punto de partida es mañana: si no, la sesión de hoy lo pisaría.
  function result(): Exercise {
    const moved = !cur || pos.weight !== cur.weight || pos.step !== (cur.step ?? 0) || m !== orig?.method || ex.sets !== orig?.sets
    if (!moved) return ex
    const from = orig && entryOf(data.log, date, orig.id) ? addDays(date, 1) : date
    return { ...ex, start: { date: from, weight: pos.weight, step: m.kind === 'tarraco' ? pos.step : undefined } }
  }

  return (
    <section class="form">
      <h1>{orig ? 'Editar ejercicio' : 'Nuevo ejercicio'}</h1>
      <label>
        Nombre
        <input value={ex.name} onInput={e => setEx({ ...ex, name: e.currentTarget.value })} />
      </label>
      <label>
        Método
        <select
          value={m.kind}
          onChange={e => setEx({ ...ex, method: DEFAULT_METHODS[e.currentTarget.value as Method['kind']] })}
        >
          <option value="double">Doble progresión</option>
          <option value="tarraco">Tarraco</option>
          <option value="bilbo">Bilbo</option>
        </select>
      </label>
      {m.kind === 'double' && (
        <>
          {num('Reps mín.', m.rmin, n => setM({ rmin: n }))}
          {num('Reps máx.', m.rmax, n => setM({ rmax: n }))}
          {num('Sube (kg)', m.inc, n => setM({ inc: n }))}
          {num('Series', ex.sets, n => setEx({ ...ex, sets: n }))}
        </>
      )}
      {m.kind === 'tarraco' && (
        <>
          <label>
            Escalones (reps×series)
            <input value={showSteps(m.steps)} onChange={e => {
              const steps = parseSteps(e.currentTarget.value)
              if (steps.length) setM({ steps })
            }} />
          </label>
          {num('Sube por escalón (kg)', m.stepInc, n => setM({ stepInc: n }))}
          {num('Sube por ciclo (kg)', m.cycleInc, n => setM({ cycleInc: n }))}
          <label>
            Escalón actual
            <select value={pos.step} onChange={e => setPos({ ...pos, step: Number(e.currentTarget.value) })}>
              {m.steps.map((s, i) => (
                <option value={i}>{i + 1}: {s.reps}×{s.sets}</option>
              ))}
            </select>
          </label>
        </>
      )}
      {m.kind === 'bilbo' && (
        <>
          {num('Sube (kg)', m.inc, n => setM({ inc: n }))}
          {num('Umbral de reps', m.threshold, n => setM({ threshold: n }))}
        </>
      )}
      {num('Peso actual (kg)', pos.weight, n => setPos({ ...pos, weight: n }))}
      <fieldset class="choice">
        <legend>Descanso</legend>
        {[60, 120, 180].map(sec => (
          <button type="button" aria-pressed={ex.rest === sec} onClick={() => setEx({ ...ex, rest: sec })}>{sec / 60} min</button>
        ))}
        {num('Otro, en segundos', ex.rest, n => setEx({ ...ex, rest: n }))}
      </fieldset>
      <div class="actions">
        <button class="go" disabled={!validExercise(result())} onClick={() => onDone(result())}>Guardar</button>
        <button class="ghost" onClick={() => onDone(null)}>Cancelar</button>
      </div>
    </section>
  )
}
