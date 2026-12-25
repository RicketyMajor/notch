import { useState } from 'preact/hooks'
import type { ScreenProps } from '../app'
import { progress } from '../engine/progress'
import { fmt, methodLabel } from '../engine/text'

export function History({ data }: ScreenProps) {
  const [, setId] = useState<string | null>(null)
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
