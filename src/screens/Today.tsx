import { useEffect, useState } from 'preact/hooks'
import type { ScreenProps } from '../app'
import { currentExercise, entryOf, nextTrainingDay, todayTarget, weekdayOf } from '../engine/day'
import { progress } from '../engine/progress'
import { fmt, methodLabel, parseNum, verdictText, WEEKDAYS } from '../engine/text'
import { editSet, logSet } from '../store'
import type { State } from '../engine/types'
import { Check, Minus, Plus } from '../icons'
import { cancelRest, startRest } from '../timer'

export function Today({ data, setData, date }: ScreenProps) {
  const wd = weekdayOf(date)
  const day = data.week[wd]
  const [order, setOrder] = useState(day.exercises)
  const [reps, setReps] = useState<number | null>(null)
  const [weight, setWeight] = useState<number | null>(null) // peso de hoy, si se cambió
  const [verdict, setVerdict] = useState<{ name: string; s: State } | null>(null)
  const [editing, setEditing] = useState<number | null>(null) // serie que se corrige
  const [focus, setFocus] = useState<string | null>(null) // ejercicio terminado que se vuelve a abrir
  const [lastId, setLastId] = useState<string | null>(null) // último ejercicio terminado
  const [restEnd, setRestEnd] = useState(0)

  const next = nextTrainingDay(data, date)
  const upcoming = next ? `${WEEKDAYS[weekdayOf(next.date)].toLowerCase()}: ${next.day.name}` : '—'
  if (!day.exercises.length) return (
    <section class="center">
      <h1>Hoy descansas</h1>
      <p>Próximo: {upcoming}</p>
    </section>
  )

  function fixLast() {
    const s = entryOf(data.log, date, lastId!)!.sets
    setFocus(lastId)
    setEditing(s.length - 1)
    setReps(null)
    setVerdict(null)
  }

  const id = focus ?? currentExercise(data, date, order)
  const rest = (
    <Rest
      end={restEnd}
      onSkip={() => {
        cancelRest()
        setRestEnd(0)
      }}
    />
  )
  if (verdict) return (
    <section class="center">
      <p class="muted">{verdict.name}</p>
      <p class={`verdict ${verdict.s.verdict}`}>{verdictText(verdict.s)}</p>
      {rest}
      <button class="go" onClick={() => setVerdict(null)}>Siguiente</button>
      <button class="ghost" onClick={fixLast}>Corregir última serie</button>
    </section>
  )
  if (!id) return (
    <section class="center">
      <h1>Listo por hoy</h1>
      <p>Nos vemos el {upcoming}</p>
    </section>
  )

  const ex = data.exercises[id]
  const t = todayTarget(ex, data.log, date)
  const sets = entryOf(data.log, date, id)?.sets ?? []
  const w = weight ?? sets.at(-1)?.weight ?? t.weight
  const k = editing ?? sets.length
  const r = reps ?? (editing !== null ? sets[editing].reps : t.reps)
  const doneCount = order.filter(x => currentExercise(data, date, [x]) === null).length

  function reset() {
    setReps(null)
    setEditing(null)
  }

  function confirm() {
    if (editing !== null) {
      const d = editSet(data, date, id!, editing, { weight: w, reps: r })
      setData(d)
      reset()
      if (focus) {
        setFocus(null)
        setVerdict({ name: ex.name, s: progress(ex, d.log) })
      }
      return
    }
    const d = logSet(data, date, id!, { weight: w, reps: r })
    setData(d)
    reset()
    if (sets.length + 1 >= t.sets) {
      setWeight(null)
      setLastId(id)
      setVerdict({ name: ex.name, s: progress(ex, d.log) })
    }
    const nextId = currentExercise(d, date, order)
    if (nextId) startRest(ex.rest, `Sigue: ${data.exercises[nextId].name}`).then(setRestEnd)
  }

  function skip() {
    setOrder([...order.filter(x => x !== id), id!])
    setWeight(null)
    reset()
  }

  return (
    <section class="today">
      <header class="bar">
        <span>{WEEKDAYS[wd]} · {day.name}</span>
        <span>{doneCount + 1}/{order.length}</span>
      </header>
      <h1>{ex.name}</h1>
      <div class="meta">
        <span class="tag">{methodLabel(ex, t)}</span>
        <label class="weight">
        <input
          type="text"
          inputMode="decimal"
          aria-label="Peso de hoy en kg"
          value={fmt(w)}
          onChange={e => {
            const n = parseNum(e.currentTarget.value)
            if (n !== null) setWeight(n)
          }}
        />{' '}
        kg
        </label>
      </div>
      <p class="set">
        {editing !== null ? `Corrigiendo serie ${k + 1}` : `Serie ${k + 1} de ${t.sets}`}
        {t.reference[k] != null && <span class="muted"> · vez pasada {t.reference[k]}</span>}
      </p>
      <div class="stepper">
        <button aria-label="Una repetición menos" onClick={() => setReps(Math.max(0, r - 1))}><Minus /></button>
        <output aria-live="polite" aria-label="Repeticiones">{r}</output>
        <button aria-label="Una repetición más" onClick={() => setReps(r + 1)}><Plus /></button>
      </div>
      <button class="go" onClick={confirm}><Check /> {editing !== null ? 'Corregir' : 'Listo'}</button>
      <ol class="chips">
        {Array.from({ length: t.sets }, (_, i) => (
          <li>
            <button class={i === k ? 'on' : i < sets.length ? 'done' : ''} disabled={i >= sets.length} onClick={() => {
                setEditing(i)
                setReps(null)
              }}>
              S{i + 1} {sets[i]?.reps ?? '__'}
            </button>
          </li>
        ))}
      </ol>
      {rest}
      <button class="ghost skip" onClick={skip}>Saltar ejercicio</button>
    </section>
  )
}

function Rest({ end, onSkip }: { end: number; onSkip: () => void }) {
  const [, tick] = useState(0)
  useEffect(() => {
    const t = setInterval(() => {
      tick(n => n + 1)
      if (Date.now() >= end) clearInterval(t)
    }, 250)
    return () => clearInterval(t)
  }, [end])
  const left = Math.ceil((end - Date.now()) / 1000)
  if (left <= 0) return null
  return (
    <p class="rest" role="timer">
      <span>Descanso</span>
      <span class="clock">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</span>
      <button class="ghost" onClick={onSkip}>Saltar</button>
    </p>
  )
}
