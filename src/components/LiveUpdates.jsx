import { useState, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { describeChanges } from '../services/groceryUpdates'

const SHOW_MS = 4000

// Brief pop-ups for what the other person does to the list you're looking at
export default function LiveUpdates({ list, myHouse }) {
  const [toasts, setToasts] = useState([])
  const previous = useRef(null)
  const nextId   = useRef(0)
  const timers   = useRef(new Set())

  useEffect(() => {
    const prev = previous.current
    previous.current = list
    if (!prev || !list || prev.id !== list.id || !myHouse) return

    const fresh = describeChanges(prev, list, myHouse).map(text => ({ id: nextId.current++, text }))
    if (!fresh.length) return
    setToasts(t => [...t, ...fresh].slice(-3))
    const timer = setTimeout(() => {
      timers.current.delete(timer)
      setToasts(t => t.filter(x => !fresh.some(f => f.id === x.id)))
    }, SHOW_MS)
    timers.current.add(timer)
  }, [list, myHouse])

  useEffect(() => {
    const active = timers.current
    return () => active.forEach(clearTimeout)
  }, [])

  return createPortal(
    <div aria-live="polite" className="fixed inset-x-0 bottom-28 z-40 px-4 flex flex-col items-center gap-2 pointer-events-none">
      {toasts.map(t => (
        <div key={t.id} className="animate-slide-up bg-raised border border-gold/40 text-cream text-sm rounded-full px-4 py-2 shadow-lg max-w-full truncate">
          {t.text}
        </div>
      ))}
    </div>,
    document.body
  )
}
