import { useState } from 'preact/hooks'
import type { ScreenProps } from '../app'
import { currentExercise, entryOf, todayTarget, weekdayOf } from '../engine/day'
import { progress } from '../engine/progress'
import { fmt, methodLabel, verdictText, WEEKDAYS } from '../engine/text'
import { logSet } from '../store'

export function Today({ data, setData, date }: ScreenProps) {
  const wd = weekdayOf(date)
  const day = data.week[wd]
  const [order, setOrder] = useState(day.exercises)
  const [reps, setReps] = useState<number | null>(null)
  const [verdict, setVerdict] = useState<string | null>(null)

  const id = currentExercise(data, date, order)
  if (verdict) return (
    <section class="center">
      <p class="verdict">{verdict}</p>
      <button class="go" onClick={() => setVerdict(null)}>Siguiente</button>
    </section>
  )
  if (!id) return <section class="center"><h1>Listo por hoy</h1></section>

  const ex = data.exercises[id]
  const t = todayTarget(ex, data.log, date)
  const sets = entryOf(data.log, date, id)?.sets ?? []
  const w = sets.at(-1)?.weight ?? t.weight
  const k = sets.length
  const r = reps ?? t.reps
  const doneCount = order.filter(x => currentExercise(data, date, [x]) === null).length

  function confirm() {
    const d = logSet(data, date, id!, { weight: w, reps: r })
    setData(d)
    setReps(null)
    if (sets.length + 1 >= t.sets) setVerdict(`${ex.name}: ${verdictText(progress(ex, d.log))}`)
  }

  function skip() {
    setOrder([...order.filter(x => x !== id), id!])
    setReps(null)
  }

  return (
    <section class="today">
      <header>
        <span>{WEEKDAYS[wd]} · {day.name}</span>
        <span>{doneCount + 1}/{order.length}</span>
      </header>
      <h1>{ex.name}</h1>
      <p class="method">{methodLabel(ex, t)}</p>
      <p class="weight">{fmt(w)} kg</p>
      <p class="set">
        Serie {k + 1} de {t.sets}
        {t.reference[k] != null && <span> · vez pasada: {t.reference[k]}</span>}
      </p>
      <div class="stepper">
        <button aria-label="menos" onClick={() => setReps(Math.max(0, r - 1))}>−</button>
        <output>{r}</output>
        <button aria-label="más" onClick={() => setReps(r + 1)}>+</button>
      </div>
      <button class="go" onClick={confirm}>✓ listo</button>
      <ol class="chips">
        {Array.from({ length: t.sets }, (_, i) => (
          <li>S{i + 1} {sets[i]?.reps ?? '__'}</li>
        ))}
      </ol>
      <button class="skip" onClick={skip}>Saltar</button>
    </section>
  )
}
