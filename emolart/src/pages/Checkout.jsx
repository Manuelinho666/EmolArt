import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { addDoc, collection, doc, serverTimestamp, updateDoc } from 'firebase/firestore'
import { db } from '../firebase'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useSettings } from '../context/SettingsContext'
import { useToast } from '../context/ToastContext'
import { money } from '../lib/format'

export default function Checkout() {
  const { user, profile } = useAuth()
  const cart = useCart()
  const s = useSettings()
  const toast = useToast()
  const nav = useNavigate()
  const [f, setF] = useState({ name: '', phone: '', address: '', city: '', notes: '', save: true })
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (profile) setF((x) => ({ ...x, name: profile.name || user?.displayName || '', phone: profile.phone || '', address: profile.address || '', city: profile.city || '' }))
  }, [profile, user])

  if (cart.items.length === 0) return (
    <div className="container empty" style={{ padding: '5rem 0' }}><span className="e">🫖</span><h2>No hay nada en el carrito</h2>
      <Link to="/tienda" className="btn" style={{ marginTop: '1rem' }}>Ir a la tienda</Link></div>
  )

  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      const order = {
        userId: user.uid,
        userEmail: user.email,
        customer: { name: f.name, phone: f.phone, address: f.address, city: f.city },
        notes: f.notes,
        items: cart.items.map(({ id, name, price, qty, image }) => ({ id, name, price, qty, image })),
        subtotal: cart.subtotal, shipping: cart.shipping, total: cart.total,
        status: 'pendiente',
        history: [{ status: 'pendiente', at: new Date().toISOString() }],
        createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
      }
      const ref = await addDoc(collection(db, 'orders'), order)
      if (f.save) await updateDoc(doc(db, 'users', user.uid), { name: f.name, phone: f.phone, address: f.address, city: f.city }).catch(() => {})
      sessionStorage.setItem('last-order', JSON.stringify({ id: ref.id, ...order, createdAt: null, updatedAt: null }))
      cart.clear()
      nav(`/pedido/${ref.id}`)
    } catch (err) {
      console.error(err)
      toast('No se pudo enviar el pedido. Intenta de nuevo.', 'error')
    } finally { setBusy(false) }
  }

  return (
    <div className="container">
      <div className="page-title"><span className="script" style={{ fontSize: '1.6rem' }}>ya casi</span><h1>Finalizar pedido</h1></div>
      <form className="checkout" onSubmit={submit}>
        <div className="card">
          <h3 style={{ marginBottom: '1.2rem' }}>📦 ¿A dónde lo enviamos?</h3>
          <div className="row">
            <div className="field"><label>Nombre completo</label><input required value={f.name} onChange={set('name')} /></div>
            <div className="field"><label>Celular / WhatsApp</label><input required type="tel" value={f.phone} onChange={set('phone')} placeholder="300 123 4567" /></div>
          </div>
          <div className="row">
            <div className="field"><label>Dirección</label><input required value={f.address} onChange={set('address')} placeholder="Calle, número, apto, barrio" /></div>
            <div className="field"><label>Ciudad</label><input required value={f.city} onChange={set('city')} placeholder="Bogotá" /></div>
          </div>
          <div className="field"><label>Notas (opcional)</label><textarea value={f.notes} onChange={set('notes')} placeholder="¿Es para regalo? ¿Quieres algún mensaje o personalización?" /></div>
          <label className="check"><input type="checkbox" checked={f.save} onChange={set('save')} /> Guardar estos datos para la próxima</label>
          <div className="pay-note"><b>💳 ¿Cómo pago?</b><br />{s.paymentInfo}</div>
        </div>
        <div className="card summary">
          <h3 style={{ marginBottom: '1rem' }}>Tu pedido</h3>
          {cart.items.map((i) => (
            <div key={i.id} className="citem" style={{ gridTemplateColumns: '60px 1fr auto' }}>
              {i.image ? <img src={i.image} alt="" style={{ width: 60, height: 60 }} /> : <div className="ph" style={{ width: 60, height: 60 }} />}
              <div><div className="n">{i.name}</div><span className="muted">x{i.qty}</span></div>
              <b>{money(i.price * i.qty)}</b>
            </div>
          ))}
          <div style={{ marginTop: '1rem' }}>
            <div className="sum-line"><span>Subtotal</span><b>{money(cart.subtotal)}</b></div>
            <div className="sum-line"><span>Envío</span><b>{cart.shipping ? money(cart.shipping) : 'Gratis 🎉'}</b></div>
            <div className="sum-line total"><span>Total</span><span>{money(cart.total)}</span></div>
          </div>
          <button className="btn btn-block" disabled={busy}>{busy ? 'Enviando…' : 'Confirmar pedido 🎨'}</button>
          <p className="muted center" style={{ fontSize: '.82rem', marginTop: '.8rem' }}>No se cobra nada ahora. Te contactamos para confirmar.</p>
        </div>
      </form>
    </div>
  )
}
