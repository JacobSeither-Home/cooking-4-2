import { useState, useEffect, useRef } from 'react'

const HOLD_MS     = 300   // how long a finger rests on a meal before it lifts
const MOVE_CANCEL = 10    // px of movement before that which means "scrolling"
const EDGE        = 110   // px from top/bottom of the screen where the page auto-scrolls
const MAX_SPEED   = 14    // px per frame

/**
 * Touch-only "hold, then drag" between days.
 * Rows carry data-plan-id, drop targets carry data-date-key.
 *
 * The listeners stay attached to the container the whole time: iOS only lets
 * a page block scrolling from a non-passive touchmove listener that was already
 * there when the touch began.
 */
export function useHoldDrag({ enabled, onDrop }) {
  const containerRef = useRef(null)
  const ghostRef     = useRef(null)
  const cancelRef    = useRef(() => {})
  const onDropRef    = useRef(onDrop)
  onDropRef.current  = onDrop

  const [drag, setDrag]         = useState(null)   // { planId, left, top, width }
  const [overDate, setOverDate] = useState(null)

  useEffect(() => {
    const el = containerRef.current
    if (!el || !enabled) return

    let touch = null   // { planId, row, startX, startY, x, y, active, over }
    let timer = null
    let frame = null

    const reset = () => {
      clearTimeout(timer)
      cancelAnimationFrame(frame)
      touch = null
      setDrag(null)
      setOverDate(null)
    }
    cancelRef.current = reset

    const updateTarget = () => {
      const card = document.elementFromPoint(touch.x, touch.y)?.closest('[data-date-key]')
      const over = card?.dataset.dateKey ?? null
      if (over !== touch.over) {
        touch.over = over
        setOverDate(over)
      }
    }

    // Moves the ghost and scrolls the page when the finger is near an edge
    const tick = () => {
      if (!touch?.active) return
      if (ghostRef.current) {
        ghostRef.current.style.transform =
          `translate(${touch.x - touch.startX}px, ${touch.y - touch.startY}px) scale(1.03)`
      }
      const fromBottom = window.innerHeight - touch.y
      let speed = 0
      if (touch.y < EDGE)         speed = -MAX_SPEED * Math.min(1, (EDGE - touch.y) / EDGE)
      else if (fromBottom < EDGE) speed =  MAX_SPEED * Math.min(1, (EDGE - fromBottom) / EDGE)
      if (speed) window.scrollBy({ top: speed, behavior: 'instant' })
      updateTarget()
      frame = requestAnimationFrame(tick)
    }

    const lift = () => {
      const rect = touch.row.getBoundingClientRect()
      touch.active = true
      touch.startX = touch.x
      touch.startY = touch.y
      setDrag({ planId: touch.planId, left: rect.left, top: rect.top, width: rect.width })
      navigator.vibrate?.(15)
      frame = requestAnimationFrame(tick)
    }

    const onStart = (e) => {
      if (touch || e.touches.length > 1) return reset()
      const row = e.target.closest('[data-plan-id]')
      if (!row || e.target.closest('[data-no-drag]')) return
      const { clientX: x, clientY: y } = e.touches[0]
      touch = { planId: row.dataset.planId, row, startX: x, startY: y, x, y, active: false, over: null }
      timer = setTimeout(lift, HOLD_MS)
    }

    const onMove = (e) => {
      if (!touch) return
      const { clientX: x, clientY: y } = e.touches[0]
      touch.x = x
      touch.y = y
      if (touch.active) {
        if (e.cancelable) e.preventDefault()
      } else if (Math.hypot(x - touch.startX, y - touch.startY) > MOVE_CANCEL) {
        reset()
      }
    }

    const onEnd = (e) => {
      if (!touch?.active) return reset()
      if (e.cancelable) e.preventDefault()   // don't also open the recipe
      updateTarget()
      const { planId, over } = touch
      reset()
      if (over) onDropRef.current(planId, over)
    }

    // Stops the phone's own long-press menu from interrupting the hold
    const onContextMenu = (e) => { if (e.target.closest('[data-plan-id]')) e.preventDefault() }

    el.addEventListener('touchstart',  onStart, { passive: true })
    el.addEventListener('touchmove',   onMove,  { passive: false })
    el.addEventListener('touchend',    onEnd,   { passive: false })
    el.addEventListener('touchcancel', reset)
    el.addEventListener('contextmenu', onContextMenu)
    return () => {
      clearTimeout(timer)
      cancelAnimationFrame(frame)
      cancelRef.current = () => {}
      el.removeEventListener('touchstart',  onStart)
      el.removeEventListener('touchmove',   onMove)
      el.removeEventListener('touchend',    onEnd)
      el.removeEventListener('touchcancel', reset)
      el.removeEventListener('contextmenu', onContextMenu)
    }
  }, [enabled])

  return { containerRef, ghostRef, drag, overDate, cancelRef }
}
