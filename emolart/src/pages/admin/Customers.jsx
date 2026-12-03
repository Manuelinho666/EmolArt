import { useState } from 'react'
import { doc, updateDoc } from 'firebase/firestore'
import { Search } from 'lucide-react'
import { db } from '../../firebase'
import { useCollection } from '../../lib/useCollection'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { money, fecha } from '../../lib/format'
import { waLink } from '../../lib/whatsapp'
import { WhatsAppIcon } from '../../components/BrandIcons'

export default function Customers() {
  const { data: users } = useCollection('users')
  const { data: orders } = useCollection('orders')
  const { user } = useAuth()
  const toast = useToast()
  const [q, setQ] = useState('')
  const stats = (uid) => {
    const l = orders.filter((o) => o.userId === uid && o.status !== 'cancelado')
    return { n: l.length, total: l.reduce((s, o) => s + o.total, 0) }
  }
  const list = users
    .filter((u) => !q || `${u.name} ${u.email} ${u.phone}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => stats(b.id).total - stats(a.id).total)

  const toggleAdmin = async (u) => {
    if (u.id === user.uid) return toast('No puedes quitarte el admin a ti mism@', 'error')
    const role = u.role === 'admin' ? 'cliente' : 'admin'
    if (!confirm(role === 'admin' ? `¿Darle acceso de admin a ${u.email}?` : `¿Quitarle el admin a ${u.email}?`)) return
    await updateDoc(doc(db, 'users', u.id), { role }); toast('Rol actualizado')
  }

  return (
    <>
      <div className="admin-head"><div><h1>Clientes</h1><p className="muted">{users.length} registrados</p></div></div>
      <div className="search-box field" style={{ maxWidth: 380 }}>
        <Search size={18} /><input placeholder="Buscar cliente" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Cliente</th><th>Contacto</th><th>Pedidos</th><th>Total comprado</th><th>Desde</th><th>Rol</th></tr></thead>
          <tbody>
            {list.map((u) => {
              const s = stats(u.id)
              return (
                <tr key={u.id}>
                  <td><b>{u.name || '—'}</b><div className="muted" style={{ fontSize: '.8rem' }}>{u.city}</div></td>
                  <td>{u.email}<br />{u.phone && <a className="muted" style={{ fontSize: '.85rem', display: 'inline-flex', gap: '.3rem', alignItems: 'center' }} target="_blank" rel="noreferrer" href={waLink(u.phone.replace(/\D/g, '').replace(/^(3\d{9})$/, '57$1'), '¡Hola! 🎨')}><WhatsAppIcon size={13} /> {u.phone}</a>}</td>
                  <td>{s.n}</td>
                  <td><b>{money(s.total)}</b></td>
                  <td className="muted" style={{ fontSize: '.85rem' }}>{fecha(u.createdAt, false)}</td>
                  <td><button className={`btn btn-sm ${u.role === 'admin' ? '' : 'btn-outline'}`} onClick={() => toggleAdmin(u)}>{u.role === 'admin' ? '👑 Admin' : 'Cliente'}</button></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </>
  )
}
