import { useState } from 'preact/hooks'
import { todayTarget } from '../engine/day'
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
  const num = (label: string, v: number, on: (n: number) => void, step = 1) => (
    <label>
      {label}
      <input type="number" inputMode="decimal" step={step} value={v} onChange={e => on(Number(e.currentTarget.value))} />
    </label>
  )

  function save() {
    // Cambiar posición o método reinicia el punto de partida a hoy; el log anterior queda como historial.
    const moved = !cur || pos.weight !== cur.weight || pos.step !== (cur.step ?? 0) || m !== orig?.method
    const step = m.kind === 'tarraco' ? pos.step : undefined
    onDone(moved ? { ...ex, start: { date, weight: pos.weight, step } } : ex)
  }

  return (
    <section class="form">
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
          {num('Sube (kg)', m.inc, n => setM({ inc: n }), 0.5)}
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
          {num('Sube por escalón (kg)', m.stepInc, n => setM({ stepInc: n }), 0.5)}
          {num('Sube por ciclo (kg)', m.cycleInc, n => setM({ cycleInc: n }), 0.5)}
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
          {num('Sube (kg)', m.inc, n => setM({ inc: n }), 0.5)}
          {num('Umbral de reps', m.threshold, n => setM({ threshold: n }))}
        </>
      )}
      {num('Peso actual (kg)', pos.weight, n => setPos({ ...pos, weight: n }), 0.5)}
      <fieldset class="chips">
        <legend>Descanso</legend>
        {[60, 120, 180].map(sec => (
          <button aria-pressed={ex.rest === sec} onClick={() => setEx({ ...ex, rest: sec })}>{sec / 60} min</button>
        ))}
        {num('segundos', ex.rest, n => setEx({ ...ex, rest: n }), 15)}
      </fieldset>
      <button class="go" disabled={!ex.name.trim()} onClick={save}>Guardar</button>
      <button onClick={() => onDone(null)}>Cancelar</button>
    </section>
  )
}
