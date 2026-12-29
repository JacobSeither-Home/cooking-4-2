import { useState } from 'react'
import { RefreshCw, X } from 'lucide-react'
import { refreshApp, useUpdateReady } from '../services/appUpdates'

// Sits below pop-up forms (z-60), so a refresh can't wipe a half-typed recipe
export default function UpdateBanner() {
  const ready = useUpdateReady()
  const [hidden, setHidden] = useState(false)
  if (!ready || hidden) return null

  return (
    <div
      role="status"
      className="fixed inset-x-0 z-50 px-4 flex justify-center pointer-events-none"
      style={{ top: 'calc(env(safe-area-inset-top) + 0.75rem)' }}
    >
      <div className="animate-slide-up pointer-events-auto w-full max-w-sm flex items-center gap-2 bg-raised border border-gold/40 rounded-xl shadow-lg pl-4 pr-2 py-2">
        <p className="flex-1 min-w-0 text-sm text-cream">New version ready</p>
        <button onClick={refreshApp} className="btn-gold px-4 py-2 text-sm">
          <RefreshCw size={14} />
          Refresh
        </button>
        <button onClick={() => setHidden(true)} className="btn-icon border-transparent flex-shrink-0" aria-label="Not now">
          <X size={16} />
        </button>
      </div>
    </div>
  )
}
