import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { useSettings } from './SettingsContext'

const Ctx = createContext(null)
export const useCart = () => useContext(Ctx)

const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }

export function CartProvider({ children }) {
  const settings = useSettings()
  const [items, setItems] = useState(() => load('emolart-cart', []))
  const [favs, setFavs] = useState(() => load('emolart-favs', []))
  const [open, setOpen] = useState(false)

  useEffect(() => { localStorage.setItem('emolart-cart', JSON.stringify(items)) }, [items])
  useEffect(() => { localStorage.setItem('emolart-favs', JSON.stringify(favs)) }, [favs])

  const add = (p, qty = 1) => {
    setItems((prev) => {
      const ex = prev.find((i) => i.id === p.id)
      const max = p.stock ?? 99
      if (ex) return prev.map((i) => (i.id === p.id ? { ...i, qty: Math.min(max, i.qty + qty) } : i))
      return [...prev, { id: p.id, name: p.name, price: p.price, image: p.images?.[0] || '', qty: Math.min(max, qty), stock: max }]
    })
    setOpen(true)
  }
  const setQty = (id, qty) =>
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, qty: Math.max(1, Math.min(i.stock ?? 99, qty)) } : i)))
  const remove = (id) => setItems((prev) => prev.filter((i) => i.id !== id))
  const clear = () => setItems([])
  const toggleFav = (id) => setFavs((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]))

  const totals = useMemo(() => {
    const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0)
    const free = settings.freeShippingFrom > 0 && subtotal >= settings.freeShippingFrom
    const shipping = items.length === 0 || free ? 0 : Number(settings.shippingCost) || 0
    const count = items.reduce((s, i) => s + i.qty, 0)
    const missingForFree = settings.freeShippingFrom > 0 ? Math.max(0, settings.freeShippingFrom - subtotal) : 0
    return { subtotal, shipping, total: subtotal + shipping, count, missingForFree }
  }, [items, settings.shippingCost, settings.freeShippingFrom])

  return (
    <Ctx.Provider value={{ items, add, setQty, remove, clear, open, setOpen, favs, toggleFav, ...totals }}>
      {children}
    </Ctx.Provider>
  )
}
