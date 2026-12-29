import { useState } from 'react'
import { UserPlus, Trash2 } from 'lucide-react'
import { DecoDivider } from './DecoFrame'
import { useAccess } from '../hooks/useFirestore'
import { useAuth, OWNER_EMAIL } from '../hooks/useAuth'

// Who can use the app. The database rules (firestore.rules) enforce this list.
export default function AccessList() {
  const { user } = useAuth()
  const { emails, addEmail, removeEmail } = useAccess()
  const [draft,  setDraft]  = useState('')
  const [saving, setSaving] = useState(false)
  const [error,  setError]  = useState('')

  const isOwner = user?.email?.toLowerCase() === OWNER_EMAIL

  const run = async (action) => {
    setSaving(true)
    setError('')
    try {
      await action()
      return true
    } catch {
      setError('That did not save. Check your connection and try again.')
      return false
    } finally {
      setSaving(false)
    }
  }

  const handleAdd = async (e) => {
    e.preventDefault()
    const email = draft.trim().toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError('Enter a full email address.')
    if (email === OWNER_EMAIL || emails.includes(email)) return setError('That person already has access.')
    if (await run(() => addEmail(email))) setDraft('')
  }

  const handleRemove = (email) => {
    if (confirm(`Remove ${email}? They will no longer be able to use the app.`)) run(() => removeEmail(email))
  }

  return (
    <div className="space-y-2">
      <DecoDivider label="Who can use this app" />
      <p className="text-xs text-cream/40 font-body">
        {isOwner
          ? 'Add the Google email each person signs in with.'
          : 'Only the owner can change this list.'}
      </p>

      {[OWNER_EMAIL, ...emails].map(email => (
        <div key={email} className="card flex items-center gap-3 px-3 py-3">
          <p className="flex-1 min-w-0 text-sm text-cream truncate">{email}</p>
          {email === OWNER_EMAIL
            ? <span className="tag-gold text-[10px]">Owner</span>
            : isOwner && (
              <button
                onClick={() => handleRemove(email)}
                disabled={saving}
                className="btn-icon w-7 h-7 text-cream/30 hover:text-pink flex-shrink-0"
                title={`Remove ${email}`}
              >
                <Trash2 size={13} />
              </button>
            )}
        </div>
      ))}

      {isOwner && (
        <form onSubmit={handleAdd} className="flex gap-2">
          <input
            type="email"
            placeholder="name@gmail.com"
            value={draft}
            onChange={e => { setDraft(e.target.value); setError('') }}
            autoCapitalize="none"
            autoCorrect="off"
            className="flex-1 min-w-0 text-sm"
          />
          <button type="submit" disabled={saving || !draft.trim()} className="btn-gold px-4 text-sm disabled:opacity-40" title="Add person">
            <UserPlus size={15} />
          </button>
        </form>
      )}
      {error && <p className="text-xs text-pink">{error}</p>}
    </div>
  )
}
