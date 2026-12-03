import { Link } from 'react-router-dom'
import { useState } from 'react'
import { useCollection } from '../../lib/useCollection'
import { money, fecha, shortId } from '../../lib/format'
import StatusBadge from '../../components/StatusBadge'
import { seedDemo } from '../../lib/seed'
import { useToast } from '../../context/ToastContext'

export default function Dashboard() {
  const { data: orders } = useCollection('orders', { orderBy: ['createdAt', 'desc'] })
  const { data: products, loading } = useCollection('products')
  const { data: users } = useCollection('users')
  const toast = useToast()
  const [seeding, setSeeding] = useState(false)

  const valid = orders.filter((o) => o.status !== 'cancelado')
  const now = new Date()
  const thisMonth = valid.filter((o) => { const d = o.createdAt?.toDate?.(); return d && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear() })
  const sales = (l) => l.filter((o) => o.status !== 'pendiente').reduce((s, o) => s + (o.total || 0), 0)
  const pending = orders.filter((o) => o.status === 'pendiente').length
  const lowStock = products.filter((p) => p.active !== false && (p.stock ?? 0) <= 2)

  // Top productos
  const counts = {}
  valid.forEach((o) => o.items?.forEach((i) => { counts[i.name] = (counts[i.name] || 0) + i.qty }))
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5)
  const maxTop = top[0]?.[1] || 1

  const stats = [
    ['Ventas del mes', money(sales(thisMonth)), 'var(--primary)', '💰'],
    ['Pedidos pendientes', pending, 'var(--accent)', '🕒'],
    ['Productos', products.length, 'var(--secondary)', '🏺'],
    ['Clientes', users.length, 'var(--primary-soft)', '💗'],
  ]

  const seed = async () => {
    setSeeding(true)
    try { await seedDemo(); toast('Productos de ejemplo cargados ✨') } catch (e) { console.error(e); toast('Error cargando ejemplos', 'error') }
    setSeeding(false)
  }

  return (
    <>
      <div className="admin-head"><div><span className="script" style={{ fontSize: '1.5rem' }}>buen día ☀️</span><h1>Resumen</h1></div></div>
      <div className="stats">
        {stats.map(([l, v, c, e]) => (
          <div key={l} className="stat"><div className="bub" style={{ background: c }}>{e}</div><div className="v">{v}</div><div className="l">{l}</div></div>
        ))}
      </div>

      {!loading && products.length === 0 && (
        <div className="card" style={{ marginBottom: '1.5rem', background: 'var(--secondary-soft)' }}>
          <h3>👋 Tu tienda está vacía</h3>
          <p className="muted" style={{ margin: '.4rem 0 1rem' }}>Puedes crear tus productos desde cero o cargar unos de ejemplo para ver cómo se ve (después los editas o borras).</p>
          <div style={{ display: 'flex', gap: '.6rem', flexWrap: 'wrap' }}>
            <Link to="/admin/productos" className="btn">Crear mi primer producto</Link>
            <button className="btn btn-outline" onClick={seed} disabled={seeding}>{seeding ? 'Cargando…' : 'Cargar ejemplos'}</button>
          </div>
        </div>
      )}

      <div className="settings-grid">
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}><h3>Últimos pedidos</h3><Link to="/admin/pedidos" className="muted">Ver todos →</Link></div>
          {orders.length === 0 ? <p className="muted">Todavía no hay pedidos.</p> : orders.slice(0, 6).map((o) => (
            <div key={o.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '.7rem 0', borderBottom: '1px solid var(--line)', gap: '.5rem' }}>
              <div><b>#{shortId(o.id)}</b> · {o.customer?.name}<div className="muted" style={{ fontSize: '.8rem' }}>{fecha(o.createdAt)}</div></div>
              <div style={{ textAlign: 'right' }}><b>{money(o.total)}</b><br /><StatusBadge status={o.status} /></div>
            </div>
          ))}
        </div>
        <div style={{ display: 'grid', gap: '1.4rem', alignContent: 'start' }}>
          <div className="card">
            <h3 style={{ marginBottom: '1rem' }}>🏆 Más pedidos</h3>
            {top.length === 0 ? <p className="muted">Aún no hay datos.</p> : top.map(([n, c]) => (
              <div key={n} style={{ marginBottom: '.7rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '.9rem' }}><span>{n}</span><span>{c}</span></div>
                <div style={{ height: 8, borderRadius: 99, background: 'var(--secondary-soft)', marginTop: '.3rem' }}>
                  <div style={{ width: `${(c / maxTop) * 100}%`, height: '100%', borderRadius: 99, background: 'linear-gradient(90deg,var(--primary),var(--accent))' }} />
                </div>
              </div>
            ))}
          </div>
          <div className="card">
            <h3 style={{ marginBottom: '1rem' }}>⚠️ Poco inventario</h3>
            {lowStock.length === 0 ? <p className="muted">Todo bien por ahora ✨</p> : lowStock.map((p) => (
              <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '.4rem 0' }}><span>{p.name}</span><b>{p.stock ?? 0}</b></div>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}
