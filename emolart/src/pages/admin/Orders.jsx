import { useMemo, useState } from 'react'
import { arrayUnion, doc, increment, serverTimestamp, writeBatch, deleteDoc } from 'firebase/firestore'
import { X, Search, Trash2 } from 'lucide-react'
import { db } from '../../firebase'
import { useCollection } from '../../lib/useCollection'
import { money, fecha, shortId } from '../../lib/format'
import { ORDER_STATUS } from '../../lib/constants'
import { waLink } from '../../lib/whatsapp'
import { useToast } from '../../context/ToastContext'
import StatusBadge, { Timeline } from '../../components/StatusBadge'
import { WhatsAppIcon } from '../../components/BrandIcons'
import Loader from '../../components/Loader'

const DISCOUNTS_STOCK = ['confirmado', 'preparacion', 'enviado', 'entregado']

async function changeStatus(o, status, note) {
  const batch = writeBatch(db)
  const upd = { status, updatedAt: serverTimestamp(), history: arrayUnion({ status, at: new Date().toISOString(), by: 'admin' }) }
  if (note !== undefined) upd.adminNote = note
  // Descuenta inventario al confirmar; lo devuelve si se cancela después
  if (!o.stockApplied && DISCOUNTS_STOCK.includes(status)) {
    o.items.forEach((i) => batch.update(doc(db, 'products', i.id), { stock: increment(-i.qty) }))
    upd.stockApplied = true
  }
  if (o.stockApplied && status === 'cancelado') {
    o.items.forEach((i) => batch.update(doc(db, 'products', i.id), { stock: increment(i.qty) }))
    upd.stockApplied = false
  }
  batch.update(doc(db, 'orders', o.id), upd)
  await batch.commit()
}

function OrderModal({ o, onClose }) {
  const toast = useToast()
  const [note, setNote] = useState(o.adminNote || '')
  const [busy, setBusy] = useState(false)
  const set = async (status) => {
    setBusy(true)
    try { await changeStatus(o, status, note); toast(`Pedido ${ORDER_STATUS[status].label.toLowerCase()}`); onClose() }
    catch (e) { console.error(e); toast('No se pudo actualizar (¿algún producto fue borrado?)', 'error') }
    setBusy(false)
  }
  const msg = `¡Hola ${o.customer?.name?.split(' ')[0] || ''}! 🎨 Te escribimos de Emolart por tu pedido #${shortId(o.id)} por ${money(o.total)}.`
  const del = async () => { if (confirm('¿Eliminar este pedido para siempre?')) { await deleteDoc(doc(db, 'orders', o.id)); toast('Pedido eliminado'); onClose() } }

  return (
    <div className="modal-bg" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-head">
          <div><h2>Pedido #{shortId(o.id)}</h2><span className="muted">{fecha(o.createdAt)}</span></div>
          <button className="icon-btn" onClick={onClose}><X /></button>
        </div>
        <StatusBadge status={o.status} />
        <Timeline status={o.status} />
        <div className="settings-grid" style={{ gap: '1rem' }}>
          <div className="card" style={{ padding: '1.2rem' }}>
            <h4 style={{ fontFamily: 'var(--serif)', marginBottom: '.5rem' }}>Cliente</h4>
            <p><b>{o.customer?.name}</b></p>
            <p>{o.customer?.phone}</p>
            <p className="muted">{o.userEmail}</p>
            <p style={{ marginTop: '.5rem' }}>📍 {o.customer?.address}, {o.customer?.city}</p>
            {o.notes && <p className="pay-note" style={{ margin: '.8rem 0 0' }}>📝 {o.notes}</p>}
            {o.customer?.phone && (
              <a className="btn btn-wa btn-sm" style={{ marginTop: '1rem' }} target="_blank" rel="noreferrer"
                href={waLink(o.customer.phone.replace(/\D/g, '').replace(/^(3\d{9})$/, '57$1'), msg)}><WhatsAppIcon size={16} /> Escribirle</a>
            )}
          </div>
          <div className="card" style={{ padding: '1.2rem' }}>
            <h4 style={{ fontFamily: 'var(--serif)', marginBottom: '.5rem' }}>Productos</h4>
            {o.items.map((i) => (
              <div key={i.id} style={{ display: 'flex', gap: '.6rem', alignItems: 'center', marginBottom: '.5rem' }}>
                {i.image && <img className="thumb" style={{ width: 42, height: 42 }} src={i.image} alt="" />}
                <span style={{ flex: 1 }}>{i.qty} × {i.name}</span><b>{money(i.price * i.qty)}</b>
              </div>
            ))}
            <div style={{ borderTop: '1px dashed var(--line)', paddingTop: '.6rem', marginTop: '.6rem' }}>
              <div className="sum-line"><span>Envío</span><span>{o.shipping ? money(o.shipping) : 'Gratis'}</span></div>
              <div className="sum-line" style={{ fontWeight: 800, fontSize: '1.1rem' }}><span>Total</span><span>{money(o.total)}</span></div>
            </div>
          </div>
        </div>
        <div className="field" style={{ marginTop: '1rem' }}><label>Nota interna (solo la ves tú)</label>
          <textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Ej: pagó por Nequi, guía Servientrega 123…" /></div>
        <label style={{ fontWeight: 800, fontSize: '.85rem' }}>Cambiar estado</label>
        <div className="filter-pills" style={{ marginTop: '.5rem' }}>
          {Object.entries(ORDER_STATUS).map(([k, v]) => (
            <button key={k} disabled={busy} className={o.status === k ? 'on' : ''} onClick={() => set(k)}>{v.emoji} {v.label}</button>
          ))}
        </div>
        <p className="muted" style={{ fontSize: '.8rem' }}>Al confirmar se descuenta el inventario automáticamente; si cancelas después, se devuelve.</p>
        <button className="btn btn-sm btn-outline" style={{ marginTop: '1rem' }} onClick={del}><Trash2 size={15} /> Eliminar pedido</button>
      </div>
    </div>
  )
}

export default function Orders() {
  const { data: orders, loading } = useCollection('orders', { orderBy: ['createdAt', 'desc'] })
  const [filter, setFilter] = useState('')
  const [q, setQ] = useState('')
  const [openId, setOpenId] = useState(null)
  const open = orders.find((o) => o.id === openId)

  const list = useMemo(() => orders.filter((o) =>
    (!filter || o.status === filter) &&
    (!q || `${o.id} ${o.customer?.name} ${o.customer?.phone} ${o.userEmail}`.toLowerCase().includes(q.toLowerCase()))), [orders, filter, q])

  return (
    <>
      <div className="admin-head"><div><h1>Pedidos</h1><p className="muted">Se actualiza en tiempo real ⚡</p></div></div>
      <div className="filter-pills">
        <button className={!filter ? 'on' : ''} onClick={() => setFilter('')}>Todos ({orders.length})</button>
        {Object.entries(ORDER_STATUS).map(([k, v]) => {
          const n = orders.filter((o) => o.status === k).length
          return <button key={k} className={filter === k ? 'on' : ''} onClick={() => setFilter(k)}>{v.emoji} {v.label} ({n})</button>
        })}
      </div>
      <div className="search-box field" style={{ maxWidth: 380 }}>
        <Search size={18} /><input placeholder="Buscar por cliente, celular o número" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {loading ? <Loader /> : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Pedido</th><th>Cliente</th><th>Productos</th><th>Total</th><th>Estado</th><th>Fecha</th></tr></thead>
            <tbody>
              {list.map((o) => (
                <tr key={o.id} style={{ cursor: 'pointer' }} onClick={() => setOpenId(o.id)}>
                  <td><b>#{shortId(o.id)}</b></td>
                  <td>{o.customer?.name}<div className="muted" style={{ fontSize: '.8rem' }}>{o.customer?.city}</div></td>
                  <td>{o.items?.reduce((s, i) => s + i.qty, 0)} pzs</td>
                  <td><b>{money(o.total)}</b></td>
                  <td><StatusBadge status={o.status} /></td>
                  <td className="muted" style={{ fontSize: '.85rem' }}>{fecha(o.createdAt)}</td>
                </tr>
              ))}
              {list.length === 0 && <tr><td colSpan={6} className="center muted" style={{ padding: '2.5rem' }}>No hay pedidos aquí 📭</td></tr>}
            </tbody>
          </table>
        </div>
      )}
      {open && <OrderModal key={open.id + open.status} o={open} onClose={() => setOpenId(null)} />}
    </>
  )
}
