import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { ShoppingBag, User, Menu, X, LayoutDashboard, Heart } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { useSettings } from '../context/SettingsContext'

export default function Navbar() {
  const s = useSettings()
  const { count, setOpen, favs } = useCart()
  const { user, isAdmin } = useAuth()
  const [scrolled, setScrolled] = useState(false)
  const [menu, setMenu] = useState(false)
  const nav = useNavigate()

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 30)
    on(); window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  const links = [
    ['/', 'Inicio'], ['/tienda', 'Tienda'], ['/#nosotros', 'Nosotros'],
  ]
  return (
    <>
      {s.announcement && (
        <div className="announce"><div className="announce-track">
          {[0, 1, 2].map((i) => <span key={i}>{s.announcement}</span>)}
        </div></div>
      )}
      <header className={`nav ${scrolled ? 'scrolled' : ''}`}>
        <div className="container nav-inner">
          <Link to="/" className="brand">
            <img src={s.logoUrl || '/logo.jpg'} alt={s.storeName} />
            <div>
              <div className="brand-name">{s.storeName}</div>
              <div className="brand-tag">{s.tagline}</div>
            </div>
          </Link>
          <nav className="nav-links">
            {links.map(([to, l]) => to.includes('#') ? <Link key={to} to={to}>{l}</Link> : <NavLink key={to} to={to} end>{l}</NavLink>)}
          </nav>
          <div className="nav-actions">
            {isAdmin && <button className="icon-btn" title="Panel admin" onClick={() => nav('/admin')}><LayoutDashboard size={21} /></button>}
            <button className="icon-btn" title="Favoritos" onClick={() => nav('/tienda?favoritos=1')}>
              <Heart size={21} />{favs.length > 0 && <span className="badge-dot">{favs.length}</span>}
            </button>
            <button className="icon-btn" title={user ? 'Mi cuenta' : 'Ingresar'} onClick={() => nav(user ? '/cuenta' : '/login')}><User size={21} /></button>
            <button className="icon-btn" title="Carrito" onClick={() => setOpen(true)}>
              <ShoppingBag size={21} />{count > 0 && <span key={count} className="badge-dot">{count}</span>}
            </button>
            <button className="icon-btn menu-btn" onClick={() => setMenu(true)} aria-label="Menú"><Menu size={22} /></button>
          </div>
        </div>
      </header>
      {menu && (
        <div className="mobile-menu" onClick={() => setMenu(false)}>
          <button className="icon-btn close"><X /></button>
          {links.map(([to, l]) => <Link key={to} to={to}>{l}</Link>)}
          <Link to={user ? '/cuenta' : '/login'}>{user ? 'Mi cuenta' : 'Ingresar'}</Link>
          {isAdmin && <Link to="/admin">Panel admin</Link>}
        </div>
      )}
    </>
  )
}
