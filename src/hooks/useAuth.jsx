import { useState, useEffect, createContext, useContext } from 'react'
import {
  GoogleAuthProvider, signInWithCredential, signOut, onAuthStateChanged,
} from 'firebase/auth'
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore'
import { auth, db } from '../firebase'

// Always has access and manages who else does; must match firestore.rules
export const OWNER_EMAIL = 'jacobseither@gmail.com'

const AuthContext = createContext(null)
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID

async function loadProfile(firebaseUser) {
  const ref  = doc(db, 'users', firebaseUser.uid)
  const snap = await getDoc(ref)
  if (snap.exists()) return snap.data()

  const profile = {
    displayName: firebaseUser.displayName,
    email:       firebaseUser.email,
    photoURL:    firebaseUser.photoURL,
    house:       firebaseUser.email === OWNER_EMAIL ? 'jacob' : 'caroline',
    joinedAt:    serverTimestamp(),
  }
  await setDoc(ref, profile)
  return profile
}

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [deniedEmail, setDeniedEmail] = useState(null)   // signed in, but not on the access list

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          setProfile(await loadProfile(firebaseUser))
          setDeniedEmail(null)
        } catch (err) {
          if (err.code === 'permission-denied') {
            setDeniedEmail(firebaseUser.email)
            await signOut(auth)   // runs this listener again with no user
            return
          }
          console.error(err)      // offline, say: carry on with cached data
        }
        setUser(firebaseUser)
      } else {
        setUser(null)
        setProfile(null)
      }
      setLoading(false)
    })
    return unsub
  }, [])

  const signInWithGoogle = () => {
    return new Promise((resolve, reject) => {
      if (!window.google?.accounts?.oauth2) {
        reject(new Error('Google sign-in is still loading. Please try again in a moment.'))
        return
      }
      const client = window.google.accounts.oauth2.initTokenClient({
        client_id: GOOGLE_CLIENT_ID,
        scope: 'email profile openid',
        callback: async (tokenResponse) => {
          if (tokenResponse.error) {
            reject(new Error(tokenResponse.error_description || tokenResponse.error))
            return
          }
          try {
            const credential = GoogleAuthProvider.credential(null, tokenResponse.access_token)
            const result = await signInWithCredential(auth, credential)
            resolve(result)
          } catch (e) {
            reject(e)
          }
        },
        error_callback: (err) => {
          reject(new Error(err?.type || 'Google sign-in failed'))
        }
      })
      client.requestAccessToken({ prompt: 'select_account' })
    })
  }

  const logout = () => signOut(auth)

  return (
    <AuthContext.Provider value={{ user, profile, loading, deniedEmail, signInWithGoogle, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
