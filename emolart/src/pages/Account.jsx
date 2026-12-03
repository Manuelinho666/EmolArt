import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { doc, updateDoc, serverTimestamp, arrayUnion } from 'firebase/firestore'
import { LogOut } from 'lucide-react'
import { db } from '../firebase'
import { useAuth } from '../context/AuthContext'
import { useSettings } from '../context/SettingsContext'
import { useToast } from '../context/ToastContext'
import { useCollection } from '../lib/useCollection'
import { money, fecha, shortId } from '../lib/format'
import { orderMessage, waLink } from '../lib/whatsapp'
import StatusBadge, { Timeline } from '../components/StatusBadge'
import Loader from '../components/Loader'
import { WhatsAppIcon } from '../components/BrandIcons'

export default function Account() {
  const { user, profile, logout } = useAuth()
  const s = useSettings()
  const toast = useToast()
  const [tab, setTab] = useState('orders')
  const { data, loading } = useCollection('orders', { where: ['userId', '==', user.uid] })
  const orders = [...data].sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0))
  const [f, setF] = useState({ name: '', phone: '', address: '', city: '' })
  useEffect(() => { if (profile) setF({ name: profile.name || '', phone: profile.phone || '', address: profile.address || '', city: profile.city || '' }) }, [profile])

  const save = async (e) => {
    e.preventDefault()
    await updateDoc(doc(db, 'users', user.uid), f)
    toast('Datos guardados')
  }
  const cancel = async (o) => {
    if (!confirm('¿Seguro que quieres cancelar este pedido?')) return
    await updateDoc(doc(db, 'orders', o.id), { status: 'cancelado', updatedAt: serverTimestamp(), history: arrayUnion({ status: 'cancelado', at: new Date().toISOString(), by: 'cliente' }) })
    toast('Pedido cancelado')
  }

  return (
    <div className="container" style={{ paddingBottom: '5rem' }}>
      <div className="page-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'end', flexWrap: 'wrap', gap: '1rem' }}>
        <div><span className="script" style={{ fontSize: '1.6rem' }}>hola, {profile?.name?.split(' ')[0] || 'artista'} 👋</span><h1>Mi cuenta</h1></div>
        <button className="btn btn-outline btn-sm" onClick={logout}><LogOut size={16} /> Cerrar sesión</button>
      </div>
      <div className="tabs">
        <button className={tab === 'orders' ? 'on' : ''} onClick={() => setTab('orders')}>Mis pedidos</button>
        <button className={tab === 'profile' ? 'on' : ''} onClick={() => setTab('profile')}>Mis datos</button>
      </div>
      {tab === 'orders' ? (
        loading ? <Loader /> : orders.length === 0 ? (
          <div className="card empty"><span className="e">📦</span><h3>Aún no tienes pedidos</h3>
            <Link to="/tienda" className="btn" style={{ marginTop: '1rem' }}>Ir a la tienda</Link></div>
        ) : orders.map((o) => (
          <div key={o.id} className="order-card">
            <div className="order-top">
              <div><b style={{ fontFamily: 'var(--serif)', fontSize: '1.15rem' }}>Pedido #{shortId(o.id)}</b><div className="muted" style={{ fontSize: '.85rem' }}>{fecha(o.createdAt)}</div></div>
              <StatusBadge status={o.status} />
            </div>
            <Timeline status={o.status} />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
              <div className="mini-items">{o.items.map((i) => i.image ? <img key={i.id} src={i.image} title={`${i.qty} x ${i.name}`} alt="" /> : null)}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '.6rem', flexWrap: 'wrap' }}>
                <b className="price">{money(o.total)}</b>
                {s.whatsapp && <a className="btn btn-sm btn-soft" href={waLink(s.whatsapp, orderMessage(o, o.id))} target="_blank" rel="noreferrer"><WhatsAppIcon size={15} /> WhatsApp</a>}
                {o.status === 'pendiente' && <button className="btn btn-sm btn-outline" onClick={() => cancel(o)}>Cancelar</button>}
              </div>
            </div>
          </div>
        ))
      ) : (
        <form className="card" style={{ maxWidth: 640 }} onSubmit={save}>
          <div className="row">
            <div className="field"><label>Nombre</label><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
            <div className="field"><label>Celular</label><input value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></div>
          </div>
          <div className="row">
            <div className="field"><label>Dirección</label><input value={f.address} onChange={(e) => setF({ ...f, address: e.target.value })} /></div>
            <div className="field"><label>Ciudad</label><input value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })} /></div>
          </div>
          <p className="muted" style={{ marginBottom: '1rem' }}>Correo: {user.email}</p>
          <button className="btn">Guardar</button>
        </form>
      )}
    </div>
  )
}
