import { useState } from 'preact/hooks'
import type { ScreenProps } from '../app'
import { todayTarget } from '../engine/day'
import { progress } from '../engine/progress'
import { fmt, methodLabel } from '../engine/text'

export function History({ data }: ScreenProps) {
  const [id, setId] = useState<string | null>(null)

  if (id) {
    const ex = data.exercises[id]
    const entries = data.log.filter(e => e.exercise === id).sort((a, b) => b.date.localeCompare(a.date))
    return (
      <section>
        <button onClick={() => setId(null)}>← Ejercicios</button>
        <h1>{ex.name}</h1>
        <ul class="list">
          {entries.map(e => {
            const partial = e.sets.length < todayTarget(ex, data.log, e.date).sets
            return (
              <li>
                {e.date} · {fmt(e.sets[e.sets.length - 1].weight)} kg · {e.sets.map(s => s.reps).join('-')}
                {partial && ' (parcial)'}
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
      <ul class="list">
        {Object.values(data.exercises).map(ex => {
          const s = progress(ex, data.log)
          return (
            <li>
              <button onClick={() => setId(ex.id)}>
                {ex.name} — {methodLabel(ex, s)} · {fmt(s.weight)} kg × {s.reps}
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
