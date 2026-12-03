import { createContext, useContext, useEffect, useState } from 'react'
import { doc, onSnapshot } from 'firebase/firestore'
import { db, firebaseReady } from '../firebase'
import { DEFAULT_SETTINGS } from '../lib/constants'

const Ctx = createContext(DEFAULT_SETTINGS)
export const useSettings = () => useContext(Ctx)

function hexToRgb(hex) {
  const h = hex.replace('#', '')
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16)
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`
}
function shade(hex, amt) {
  const [r, g, b] = hexToRgb(hex).split(' ').map(Number)
  const f = (c) => Math.max(0, Math.min(255, Math.round(c + amt * (amt < 0 ? c : 255 - c))))
  return '#' + [f(r), f(g), f(b)].map((c) => c.toString(16).padStart(2, '0')).join('')
}

export function applyColors(colors) {
  const root = document.documentElement.style
  const c = { ...DEFAULT_SETTINGS.colors, ...colors }
  root.setProperty('--primary', c.primary)
  root.setProperty('--primary-rgb', hexToRgb(c.primary))
  root.setProperty('--primary-dark', shade(c.primary, -0.28))
  root.setProperty('--primary-soft', shade(c.primary, 0.6))
  root.setProperty('--secondary', c.secondary)
  root.setProperty('--secondary-rgb', hexToRgb(c.secondary))
  root.setProperty('--secondary-soft', shade(c.secondary, 0.55))
  root.setProperty('--accent', c.accent)
  root.setProperty('--accent-rgb', hexToRgb(c.accent))
  root.setProperty('--bg', c.bg)
  root.setProperty('--text', c.text)
  root.setProperty('--text-rgb', hexToRgb(c.text))
}

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS)

  useEffect(() => {
    applyColors(DEFAULT_SETTINGS.colors)
    if (!firebaseReady) return
    return onSnapshot(doc(db, 'settings', 'site'), (s) => {
      const data = s.exists() ? s.data() : {}
      const merged = { ...DEFAULT_SETTINGS, ...data, colors: { ...DEFAULT_SETTINGS.colors, ...(data.colors || {}) } }
      setSettings(merged)
      applyColors(merged.colors)
      document.title = `${merged.storeName} · ${merged.tagline}`
    })
  }, [])

  return <Ctx.Provider value={settings}>{children}</Ctx.Provider>
}
