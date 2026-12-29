import { useState } from 'react'
import { RefreshCw } from 'lucide-react'
import { DecoDivider } from './DecoFrame'
import { checkForUpdate, refreshApp, useUpdateReady } from '../services/appUpdates'

export default function AppUpdate() {
  const ready = useUpdateReady()
  const [checking, setChecking] = useState(false)
  const [message,  setMessage]  = useState('')

  const check = async () => {
    setChecking(true)
    setMessage('')
    try {
      if (!await checkForUpdate()) setMessage('You have the latest version.')
    } catch {
      setMessage('Could not check for updates. Check your connection and try again.')
    } finally {
      setChecking(false)
    }
  }

  return (
    <div className="space-y-2">
      <DecoDivider label="App updates" />
      {ready ? (
        <button onClick={refreshApp} className="btn-gold w-full text-sm py-3">
          <RefreshCw size={14} />
          Refresh to the new version
        </button>
      ) : (
        <button onClick={check} disabled={checking} className="btn-ghost w-full py-3">
          <RefreshCw size={14} className={checking ? 'animate-spin' : ''} />
          {checking ? 'Checking…' : 'Check for updates'}
        </button>
      )}
      {message && !ready && <p role="status" className="text-xs text-cream/50 text-center">{message}</p>}
    </div>
  )
}
