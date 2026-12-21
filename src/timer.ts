import { Capacitor } from '@capacitor/core'
import { LocalNotifications } from '@capacitor/local-notifications'

const ID = 1
const native = Capacitor.isNativePlatform()

export async function setupRest() {
  if (!native) return
  await LocalNotifications.requestPermissions()
  await LocalNotifications.createChannel({ id: 'descanso', name: 'Descanso', importance: 5, vibration: true })
}

// Devuelve la hora de fin; la cuenta regresiva se calcula desde ella, así sobrevive a la pantalla apagada.
export async function startRest(seconds: number, body: string): Promise<number> {
  const end = Date.now() + seconds * 1000
  if (native)
    await LocalNotifications.schedule({
      notifications: [
        { id: ID, title: 'Descanso terminado', body, channelId: 'descanso', schedule: { at: new Date(end), allowWhileIdle: true } },
      ],
    })
  return end
}

export async function cancelRest() {
  if (native) await LocalNotifications.cancel({ notifications: [{ id: ID }] })
}
