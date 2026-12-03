import { useState } from 'react'
import { NavLink, Outlet, Link } from 'react-router-dom'
import { LayoutDashboard, Package, Tags, ShoppingBag, Users, Palette, Store, LogOut, Menu } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useSettings } from '../../context/SettingsContext'
import { useCollection } from '../../lib/useCollection'

export default function AdminLayout() {
  const { logout, profile } = useAuth()
  const s = useSettings()
  const [open, setOpen] = useState(false)
  const { data: pending } = useCollection('orders', { where: ['status', '==', 'pendiente'] })
  const links = [
    ['/admin', 'Resumen', LayoutDashboard],
    ['/admin/pedidos', 'Pedidos', ShoppingBag, pending.length],
    ['/admin/productos', 'Productos', Package],
    ['/admin/categorias', 'Categorías', Tags],
    ['/admin/clientes', 'Clientes', Users],
    ['/admin/personalizar', 'Personalizar página', Palette],
  ]
  return (
    <div className="admin">
      <div className="admin-mobile-top">
        <button className="icon-btn" onClick={() => setOpen(true)}><Menu /></button>
        <b className="brand-name" style={{ fontSize: '1.6rem' }}>{s.storeName} admin</b>
        <span style={{ width: 42 }} />
      </div>
      {open && <div className="overlay" style={{ zIndex: 140 }} onClick={() => setOpen(false)} />}
      <aside className={`admin-side ${open ? 'open' : ''}`} onClick={() => setOpen(false)}>
        <Link to="/" className="brand">
          <img src={s.logoUrl || '/logo.jpg'} alt="" />
          <div><div className="brand-name" style={{ fontSize: '1.7rem' }}>{s.storeName}</div><div className="brand-tag">Panel admin</div></div>
        </Link>
        {links.map(([to, label, Icon, n]) => (
          <NavLink key={to} to={to} end={to === '/admin'}>
            <Icon size={19} /> {label}
            {n > 0 && <span className="badge-dot" style={{ position: 'static', marginLeft: 'auto' }}>{n}</span>}
          </NavLink>
        ))}
        <div className="spacer" />
        <Link to="/" className="link" style={{ display: 'flex' }}><Store size={19} /> Ver tienda</Link>
        <button className="link" onClick={logout}><LogOut size={19} /> Salir</button>
        <p className="muted" style={{ fontSize: '.75rem', padding: '.5rem 1rem' }}>{profile?.email}</p>
      </aside>
      <main className="admin-main"><Outlet /></main>
    </div>
  )
}
