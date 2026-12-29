// ─────────────────────────────────────────────────────────────────────────────
// Cooking progress
// Remembers ticked ingredients and the current step on this device, so a locked
// phone or a reload mid-recipe doesn't lose them.
// ─────────────────────────────────────────────────────────────────────────────

const KEY = 'cookProgress'
// Old ticks would wrongly say an ingredient is already in, so they expire
const MAX_AGE = 12 * 60 * 60 * 1000

function readAll() {
  try {
    const all = JSON.parse(localStorage.getItem(KEY)) || {}
    return Object.fromEntries(
      Object.entries(all).filter(([, p]) => Date.now() - p.savedAt < MAX_AGE)
    )
  } catch {
    return {}
  }
}

function writeAll(all) {
  try {
    localStorage.setItem(KEY, JSON.stringify(all))
  } catch {
    // Storage full or blocked: ticks still work until the page closes
  }
}

export function loadProgress(planId) {
  const saved = readAll()[planId]
  return { step: saved?.step || 0, checked: new Set(saved?.checked || []) }
}

export function saveProgress(planId, { step, checked }) {
  writeAll({ ...readAll(), [planId]: { step, checked: [...checked], savedAt: Date.now() } })
}

export function clearProgress(planId) {
  const all = readAll()
  delete all[planId]
  writeAll(all)
}
