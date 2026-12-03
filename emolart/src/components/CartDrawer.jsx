import { useNavigate } from 'react-router-dom'
import { X, Minus, Plus, Trash2, ArrowRight } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { useSettings } from '../context/SettingsContext'
import { money } from '../lib/format'

export default function CartDrawer() {
  const c = useCart()
  const s = useSettings()
  const nav = useNavigate()
  if (!c.open) return null
  const pct = s.freeShippingFrom > 0 ? Math.min(100, (c.subtotal / s.freeShippingFrom) * 100) : 100
  return (
    <>
      <div className="overlay" onClick={() => c.setOpen(false)} />
      <aside className="drawer">
        <div className="drawer-head">
          <h3>Tu carrito <span className="script" style={{ fontSize: '1.4rem' }}>({c.count})</span></h3>
          <button className="icon-btn" onClick={() => c.setOpen(false)}><X /></button>
        </div>
        <div className="drawer-body">
          {c.items.length === 0 ? (
            <div className="empty">
              <span className="e">🫖</span>
              <h3>Tu carrito está vacío</h3>
              <p className="muted" style={{ margin: '.5rem 0 1.4rem' }}>Hay piezas lindas esperándote</p>
              <button className="btn" onClick={() => { c.setOpen(false); nav('/tienda') }}>Ir a la tienda</button>
            </div>
          ) : (
            <>
              {s.freeShippingFrom > 0 && (
                <div className="free-bar">
                  {c.missingForFree > 0 ? <>Te faltan <b>{money(c.missingForFree)}</b> para envío gratis 🚚</> : <>¡Tienes envío gratis! 🎉</>}
                  <div className="bar"><i style={{ width: `${pct}%` }} /></div>
                </div>
              )}
              {c.items.map((i) => (
                <div key={i.id} className="citem">
                  {i.image ? <img src={i.image} alt="" /> : <div className="ph" />}
                  <div>
                    <div className="n">{i.name}</div>
                    <div className="price" style={{ fontSize: '.95rem' }}>{money(i.price)}</div>
                    <div className="qty" style={{ marginTop: '.4rem' }}>
                      <button onClick={() => c.setQty(i.id, i.qty - 1)}><Minus size={14} /></button>
                      <span>{i.qty}</span>
                      <button onClick={() => c.setQty(i.id, i.qty + 1)}><Plus size={14} /></button>
                    </div>
                  </div>
                  <button className="icon-btn" onClick={() => c.remove(i.id)} aria-label="Quitar"><Trash2 size={18} /></button>
                </div>
              ))}
            </>
          )}
        </div>
        {c.items.length > 0 && (
          <div className="drawer-foot">
            <div className="sum-line"><span>Subtotal</span><b>{money(c.subtotal)}</b></div>
            <div className="sum-line"><span>Envío</span><b>{c.shipping ? money(c.shipping) : 'Gratis'}</b></div>
            <div className="sum-line total"><span>Total</span><span>{money(c.total)}</span></div>
            <button className="btn btn-block" onClick={() => { c.setOpen(false); nav('/checkout') }}>Hacer pedido <ArrowRight size={18} /></button>
          </div>
        )}
      </aside>
    </>
  )
}
