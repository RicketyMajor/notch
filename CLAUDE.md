# notch

App Android (Preact + Vite + TS + Capacitor) para registrar series con progresión automática.
Contexto curado en `context/` (local, fuera de git): empezar por `context/README.md` y el último handoff.

- Probar: `npm test`. Compilar APK: ver `context/specs/2026-12-03-notch-plan.md` tarea 13.
- El motor (`src/engine/`) es puro y se cambia con TDD; el estado se recalcula desde el log, nunca se guarda.
- Commits: Conventional Commits en inglés con scope, sin trailers. Publicar SOLO con `git push queue main:notch`;
  `origin` está bloqueado hasta el 2027-01-17 (goteo vía `../commit-queue`).
