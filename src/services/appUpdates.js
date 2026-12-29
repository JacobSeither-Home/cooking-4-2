// ─────────────────────────────────────────────────────────────────────────────
// App updates
// The service worker downloads a new version in the background and takes over,
// but the open page keeps running the old code until it reloads. This watches
// for that moment so the app can offer a refresh button.
// ─────────────────────────────────────────────────────────────────────────────
import { useSyncExternalStore } from 'react'

const CHECK_EVERY = 30 * 60 * 1000

let ready = false
let registration = null
const listeners = new Set()

function setReady() {
  ready = true
  listeners.forEach(fn => fn())
}

export function startUpdateChecks() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
  const sw = navigator.serviceWorker

  // The very first install also takes control of the page, but isn't an update
  let hadController = Boolean(sw.controller)
  sw.addEventListener('controllerchange', () => {
    if (hadController) setReady()
    hadController = true
  })

  const base = import.meta.env.BASE_URL
  registration = sw.register(`${base}sw.js`, { scope: base })
  registration.catch(err => console.error('Service worker registration failed', err))

  // A home screen app can stay open for days without loading a page, which is
  // the only time the browser looks for a new version by itself
  const quietCheck = () => {
    if (document.visibilityState === 'visible') {
      registration.then(reg => reg.update()).catch(() => {})   // offline: try next time
    }
  }
  document.addEventListener('visibilitychange', quietCheck)
  setInterval(quietCheck, CHECK_EVERY)
}

// Resolves true if a new version was found and is ready, false if there is none.
// Rejects if the check or the download failed.
export async function checkForUpdate() {
  if (ready) return true
  if (!registration) return false
  const reg = await registration
  await reg.update()

  const worker = reg.installing || reg.waiting
  if (!worker) return ready
  await new Promise((resolve, reject) => {
    const settle = () => {
      if (worker.state === 'activated') resolve()
      if (worker.state === 'redundant') reject(new Error('Update failed to install'))
    }
    worker.addEventListener('statechange', settle)
    settle()
  })
  return true
}

export const refreshApp = () => window.location.reload()

export function useUpdateReady() {
  return useSyncExternalStore(
    fn => { listeners.add(fn); return () => listeners.delete(fn) },
    () => ready
  )
}
