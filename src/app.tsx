import { useEffect, useState } from 'preact/hooks'
import { trainingDate } from './engine/day'
import type { Data } from './engine/types'
import { Backup } from './screens/Backup'
import { History } from './screens/History'
import { Routine } from './screens/Routine'
import { Today } from './screens/Today'
import { load, save } from './store'
import { setupRest } from './timer'

type Screen = 'hoy' | 'rutina' | 'historial' | 'respaldo'
const TABS: [Screen, string][] = [
  ['hoy', 'Hoy'],
  ['rutina', 'Rutina'],
  ['historial', 'Historial'],
  ['respaldo', 'Respaldo'],
]

export type ScreenProps = { data: Data; setData: (d: Data) => void; date: string }

export function App() {
  const [data, setData] = useState<Data>(load)
  const [screen, setScreen] = useState<Screen>(() => (Object.keys(data.exercises).length ? 'hoy' : 'rutina'))
  useEffect(() => save(data), [data])
  useEffect(() => {
    navigator.storage?.persist?.()
    setupRest()
  }, [])
  const date = trainingDate(new Date())
  const props = { data, setData, date }
  return (
    <>
      <nav>
        {TABS.map(([s, label]) => (
          <button key={s} aria-current={s === screen} onClick={() => setScreen(s)}>
            {label}
          </button>
        ))}
      </nav>
      <main>
        {screen === 'hoy' && <Today {...props} />}
        {screen === 'rutina' && <Routine {...props} />}
        {screen === 'historial' && <History {...props} />}
        {screen === 'respaldo' && <Backup {...props} />}
      </main>
    </>
  )
}
