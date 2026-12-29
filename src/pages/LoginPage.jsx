import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { DecoSunburst, DecoDivider } from '../components/DecoFrame'

export default function LoginPage() {
  const { user, loading, deniedEmail, signInWithGoogle } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (user) navigate('/discover', { replace: true })
  }, [user, navigate])

  if (loading) return (
    <div className="min-h-screen bg-base flex items-center justify-center">
      <DecoSunburst size={48} className="animate-shimmer" />
    </div>
  )

  return (
    <div className="min-h-screen bg-base bg-deco-pattern flex flex-col items-center justify-center px-6 py-12">

      {/* Logo area */}
      <div className="text-center mb-10 animate-fade-in">
        <DecoSunburst size={56} className="mx-auto mb-4" />
        <h1 className="font-display text-4xl text-cream tracking-wide">Cooking 4 2</h1>
        <p className="text-sm text-cream/40 mt-2 font-body tracking-widest uppercase">
          Discover · Plan · Cook
        </p>
      </div>

      <DecoDivider />

      {/* Card */}
      <div className="w-full max-w-sm mt-6 deco-corner p-6 card shadow-inner-gold animate-slide-up">
        <p className="text-center text-cream/60 text-sm font-body mb-6 leading-relaxed">
          Your shared kitchen for two houses.<br />
          Sign in to sync recipes, meals, and pantries.
        </p>

        {deniedEmail && (
          <p className="text-xs text-pink bg-pink/10 border border-pink/20 rounded-lg px-3 py-2 mb-4 text-center">
            {deniedEmail} doesn't have access yet. Ask Jacob to add it in Settings, or sign in with a different account.
          </p>
        )}

        <button
          onClick={signInWithGoogle}
          className="w-full btn-gold justify-center gap-3 py-3 text-base"
        >
          <GoogleIcon />
          Continue with Google
        </button>

        <p className="text-center text-cream/25 text-xs mt-4 font-body">
          Jacob &amp; Caroline's private kitchen
        </p>
      </div>

      {/* Deco footer */}
      <div className="mt-10 text-center">
        <DecoDivider />
        <p className="text-cream/20 text-xs font-display italic mt-2">
          "Good food is the foundation of genuine happiness."
        </p>
      </div>
    </div>
  )
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
    </svg>
  )
}
