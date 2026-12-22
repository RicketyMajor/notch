import { useState } from 'preact/hooks'
import type { ScreenProps } from '../app'
import { WEEKDAYS } from '../engine/text'
import { putDay } from '../store'

const ORDER = [1, 2, 3, 4, 5, 6, 0] // la semana empieza el lunes

export function Routine({ data, setData }: ScreenProps) {
  const [wd, setWd] = useState<number | null>(null)

  if (wd === null) return (
    <section>
      <h1>Rutina</h1>
      <ul class="list">
        {ORDER.map(i => (
          <li>
            <button onClick={() => setWd(i)}>
              {WEEKDAYS[i]} — {data.week[i].name || 'Descanso'} ({data.week[i].exercises.length})
            </button>
          </li>
        ))}
      </ul>
    </section>
  )

  const day = data.week[wd]
  return (
    <section>
      <button onClick={() => setWd(null)}>← Días</button>
      <h1>{WEEKDAYS[wd]}</h1>
      <input
        placeholder="Nombre del día (ej. Pecho-Espalda)"
        value={day.name}
        onInput={e => setData(putDay(data, wd, { ...day, name: e.currentTarget.value }))}
      />
    </section>
  )
}
