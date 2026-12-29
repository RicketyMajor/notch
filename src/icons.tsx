// Un solo trazo para todos los íconos: 24 px, línea 2.25, extremos redondos.
const icon = (d: string) => () => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.25"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
)

export const Minus = icon('M5 12h14')
export const Plus = icon('M12 5v14M5 12h14')
export const Check = icon('M5 12.5l4.5 4.5L19 7')
export const Up = icon('M6 15l6-6 6 6')
export const Down = icon('M6 9l6 6 6-6')
export const Close = icon('M6 6l12 12M18 6L6 18')
export const Back = icon('M15 6l-6 6 6 6')
