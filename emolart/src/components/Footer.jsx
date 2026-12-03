import { Link } from 'react-router-dom'
import { useSettings } from '../context/SettingsContext'
import { WhatsAppIcon, InstagramIcon } from './BrandIcons'
import { Mail, MapPin } from 'lucide-react'
import { waLink } from '../lib/whatsapp'

export default function Footer() {
  const s = useSettings()
  return (
    <>
      <footer className="footer">
        <div className="container">
          <div className="footer-grid">
            <div>
              <div className="brand-name" style={{ fontSize: '2.6rem' }}>{s.storeName}</div>
              <p style={{ opacity: .8, maxWidth: 360, marginTop: '.5rem' }}>{s.tagline}. Piezas de yeso y resina pintadas a mano con mucho cariño 🎨</p>
              <div className="socials">
                {s.instagram && <a href={`https://instagram.com/${s.instagram.replace('@', '')}`} target="_blank" rel="noreferrer" aria-label="Instagram"><InstagramIcon /></a>}
                {s.whatsapp && <a href={waLink(s.whatsapp, '¡Hola! Quiero info de sus productos 🎨')} target="_blank" rel="noreferrer" aria-label="WhatsApp"><WhatsAppIcon size={20} /></a>}
                {s.email && <a href={`mailto:${s.email}`} aria-label="Correo"><Mail size={20} /></a>}
              </div>
            </div>
            <div>
              <h4>Tienda</h4>
              <ul>
                <li><Link to="/tienda">Todos los productos</Link></li>
                <li><Link to="/tienda?favoritos=1">Mis favoritos</Link></li>
                <li><Link to="/cuenta">Mis pedidos</Link></li>
              </ul>
            </div>
            <div>
              <h4>Contacto</h4>
              <ul>
                {s.city && <li style={{ display: 'flex', gap: '.4rem' }}><MapPin size={16} /> {s.city}</li>}
                {s.whatsapp && <li>WhatsApp: +{s.whatsapp}</li>}
                {s.instagram && <li>Instagram: @{s.instagram.replace('@', '')}</li>}
              </ul>
            </div>
          </div>
          <div className="copy">
            <span>© {new Date().getFullYear()} {s.storeName}. Hecho con 💗</span>
            <Link to="/admin">Acceso admin</Link>
          </div>
        </div>
      </footer>
      {s.whatsapp && (
        <a className="wa-float" href={waLink(s.whatsapp, '¡Hola! 🎨 Vengo de la página web')} target="_blank" rel="noreferrer" aria-label="Escríbenos por WhatsApp">
          <WhatsAppIcon size={30} />
        </a>
      )}
    </>
  )
}
