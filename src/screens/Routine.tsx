import { useState } from 'preact/hooks'
import type { ScreenProps } from '../app'
import { WEEKDAYS } from '../engine/text'
import { putDay, putExercise } from '../store'
import { Back, Close, Down, Plus, Up } from '../icons'
import { ExerciseForm } from './ExerciseForm'

const ORDER = [1, 2, 3, 4, 5, 6, 0] // la semana empieza el lunes

export function Routine({ data, setData, date }: ScreenProps) {
  const [wd, setWd] = useState<number | null>(null)
  const [form, setForm] = useState<string | null>(null) // id del ejercicio en edición, o 'new'

  if (wd === null) return (
    <section>
      <h1>Rutina</h1>
      <ul class="list">
        {ORDER.map(i => (
          <li>
            <button class="row" onClick={() => setWd(i)}>
              <span>{WEEKDAYS[i]}</span>
              <span class="muted">
                {data.week[i].exercises.length ? `${data.week[i].name || 'Sin nombre'} · ${data.week[i].exercises.length}` : 'Descanso'}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )

  const day = data.week[wd]
  const setList = (exercises: string[]) => setData(putDay(data, wd, { ...day, exercises }))

  if (form) return (
    <ExerciseForm
      data={data}
      date={date}
      id={form === 'new' ? null : form}
      onDone={ex => {
        if (ex) {
          const d = putExercise(data, ex)
          setData(form === 'new' ? putDay(d, wd, { ...day, exercises: [...day.exercises, ex.id] }) : d)
        }
        setForm(null)
      }}
    />
  )

  const move = (i: number, by: number) => {
    const l = [...day.exercises]
    const j = i + by
    if (j < 0 || j >= l.length) return
    ;[l[i], l[j]] = [l[j], l[i]]
    setList(l)
  }
  const others = Object.values(data.exercises).filter(e => !day.exercises.includes(e.id))

  return (
    <section>
      <button class="ghost back" onClick={() => setWd(null)}><Back /> Días</button>
      <h1>{WEEKDAYS[wd]}</h1>
      <input
        aria-label="Nombre del día"
        placeholder="Nombre del día (ej. Pecho-Espalda)"
        value={day.name}
        onInput={e => setData(putDay(data, wd, { ...day, name: e.currentTarget.value }))}
      />
      <ol class="list">
        {day.exercises.map((id, i) => (
          <li class="item">
            <button class="row" onClick={() => setForm(id)}>{data.exercises[id].name}</button>
            <button class="icon" aria-label={`Subir ${data.exercises[id].name}`} disabled={i === 0} onClick={() => move(i, -1)}><Up /></button>
            <button class="icon" aria-label={`Bajar ${data.exercises[id].name}`} disabled={i === day.exercises.length - 1} onClick={() => move(i, 1)}><Down /></button>
            <button class="icon" aria-label={`Quitar ${data.exercises[id].name} de este día`} onClick={() => setList(day.exercises.filter((_, k) => k !== i))}><Close /></button>
          </li>
        ))}
      </ol>
      <button class="go" onClick={() => setForm('new')}><Plus /> Ejercicio nuevo</button>
      {others.length > 0 && (
        <select aria-label="Agregar un ejercicio existente" value="" onChange={e => setList([...day.exercises, e.currentTarget.value])}>
          <option value="">+ Agregar uno existente</option>
          {others.map(e => <option value={e.id}>{e.name}</option>)}
        </select>
      )}
    </section>
  )
}
