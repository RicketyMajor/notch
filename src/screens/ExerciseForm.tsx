import { useState } from 'preact/hooks'
import { DEFAULT_METHODS, type Exercise, type Method } from '../engine/types'

type Props = { data: { exercises: Record<string, Exercise> }; date: string; id: string | null; onDone: (ex: Exercise | null) => void }

export function ExerciseForm({ data, date, id, onDone }: Props) {
  const orig = id ? data.exercises[id] : null
  const [ex, setEx] = useState<Exercise>(
    () =>
      orig ?? {
        id: crypto.randomUUID(), name: '', method: DEFAULT_METHODS.double, sets: 3, rest: 120, start: { date, weight: 20 },
      },
  )
  const m = ex.method

  function save() {
    // Cambiar de método reinicia el punto de partida a hoy; el log anterior queda como historial.
    onDone(orig && m !== orig.method ? { ...ex, start: { ...ex.start, date } } : ex)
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
      <button class="go" disabled={!ex.name.trim()} onClick={save}>Guardar</button>
      <button onClick={() => onDone(null)}>Cancelar</button>
    </section>
  )
}
