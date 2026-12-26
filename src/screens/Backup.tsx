import { Capacitor } from '@capacitor/core'
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem'
import { useState } from 'preact/hooks'
import type { ScreenProps } from '../app'
import { serialize } from '../backup'

export function Backup({ data, date }: ScreenProps) {
  const [msg, setMsg] = useState('')
  const name = `notch-${date}.json`

  async function exportIt() {
    try {
      if (Capacitor.isNativePlatform()) {
        await Filesystem.writeFile({ path: name, data: serialize(data), directory: Directory.Documents, encoding: Encoding.UTF8 })
        setMsg(`Guardado en Documentos/${name}`)
      } else {
        const a = document.createElement('a')
        a.href = URL.createObjectURL(new Blob([serialize(data)], { type: 'application/json' }))
        a.download = name
        a.click()
        setMsg(`Descargado ${name}`)
      }
    } catch (e) {
      setMsg(`No se pudo exportar: ${(e as Error).message}`)
    }
  }

  return (
    <section>
      <h1>Respaldo</h1>
      <button class="go" onClick={exportIt}>Exportar</button>
      <p>{msg}</p>
    </section>
  )
}
