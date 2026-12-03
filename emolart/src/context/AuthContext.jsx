import { createContext, useContext, useEffect, useState } from 'react'
import {
  onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword,
  signInWithPopup, signOut, updateProfile, sendPasswordResetEmail,
} from 'firebase/auth'
import { doc, getDoc, setDoc, onSnapshot, serverTimestamp } from 'firebase/firestore'
import { auth, db, googleProvider } from '../firebase'

const AuthCtx = createContext(null)
export const useAuth = () => useContext(AuthCtx)

async function ensureProfile(user, extra = {}) {
  const r = doc(db, 'users', user.uid)
  const snap = await getDoc(r)
  if (!snap.exists()) {
    await setDoc(r, {
      name: extra.name || user.displayName || '',
      email: user.email,
      phone: extra.phone || '',
      address: '', city: '',
      role: 'cliente',
      createdAt: serverTimestamp(),
    })
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let unsubProfile = () => {}
    const unsub = onAuthStateChanged(auth, (u) => {
      unsubProfile()
      setUser(u)
      if (!u) { setProfile(null); setLoading(false); return }
      unsubProfile = onSnapshot(doc(db, 'users', u.uid), (s) => {
        setProfile(s.exists() ? { id: s.id, ...s.data() } : null)
        setLoading(false)
      }, () => setLoading(false))
    })
    return () => { unsub(); unsubProfile() }
  }, [])

  const value = {
    user, profile, loading,
    isAdmin: profile?.role === 'admin',
    login: (email, pass) => signInWithEmailAndPassword(auth, email, pass),
    register: async ({ name, email, password, phone }) => {
      const cred = await createUserWithEmailAndPassword(auth, email, password)
      await updateProfile(cred.user, { displayName: name })
      await ensureProfile(cred.user, { name, phone })
      return cred
    },
    loginGoogle: async () => {
      const cred = await signInWithPopup(auth, googleProvider)
      await ensureProfile(cred.user)
      return cred
    },
    resetPassword: (email) => sendPasswordResetEmail(auth, email),
    logout: () => signOut(auth),
  }
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>
}
