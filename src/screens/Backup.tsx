import { Capacitor } from '@capacitor/core'
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem'
import { useState } from 'preact/hooks'
import type { ScreenProps } from '../app'
import { parseBackup, serialize } from '../backup'

export function Backup({ data, setData, date }: ScreenProps) {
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

  async function importIt(e: Event) {
    const input = e.currentTarget as HTMLInputElement
    const file = input.files?.[0]
    input.value = '' // permite volver a elegir el mismo archivo
    if (!file) return
    try {
      const d = parseBackup(await file.text())
      if (confirm('¿Reemplazar todos los datos por los del archivo?')) {
        setData(d)
        setMsg('Datos importados')
      }
    } catch (err) {
      setMsg((err as Error).message)
    }
  }

  return (
    <section>
      <h1>Respaldo</h1>
      <p class="muted">Tus datos viven solo en este teléfono. Exporta un archivo de vez en cuando para no perderlos.</p>
      <button class="go" onClick={exportIt}>Exportar</button>
      <label class="file button">
        Importar
        <input type="file" accept="application/json,.json" onChange={importIt} />
      </label>
      <p class="status" role="status">{msg}</p>
    </section>
  )
}
