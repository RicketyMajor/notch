import { useState } from 'preact/hooks'
import type { ScreenProps } from '../app'
import { todayTarget } from '../engine/day'
import { progress } from '../engine/progress'
import { fmt, methodLabel, shortDate } from '../engine/text'
import { Back } from '../icons'

export function History({ data }: ScreenProps) {
  const [id, setId] = useState<string | null>(null)

  if (id) {
    const ex = data.exercises[id]
    const entries = data.log.filter(e => e.exercise === id).sort((a, b) => b.date.localeCompare(a.date))
    return (
      <section>
        <button class="ghost back" onClick={() => setId(null)}><Back /> Ejercicios</button>
        <h1>{ex.name}</h1>
        {entries.length === 0 && <p class="muted">Todavía no hay sesiones de este ejercicio.</p>}
        <ul class="list">
          {entries.map(e => {
            const partial = e.sets.length < todayTarget(ex, data.log, e.date).sets
            return (
              <li class="entry">
                <span class="muted">{shortDate(e.date)}</span>
                <span>{fmt(e.sets[e.sets.length - 1].weight)} kg</span>
                <span class="reps">{e.sets.map(s => s.reps).join(' · ')}{partial && <em> parcial</em>}</span>
              </li>
            )
          })}
        </ul>
      </section>
    )
  }

  return (
    <section>
      <h1>Historial</h1>
      {Object.keys(data.exercises).length === 0 && <p class="muted">Aquí verás cada ejercicio cuando lo agregues en Rutina.</p>}
      <ul class="list">
        {Object.values(data.exercises).map(ex => {
          const s = progress(ex, data.log)
          return (
            <li>
              <button class="row" onClick={() => setId(ex.id)}>
                <span>{ex.name}</span>
                <span class="muted">{methodLabel(ex, s)} · {fmt(s.weight)} kg × {s.reps}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
