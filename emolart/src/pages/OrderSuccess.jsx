import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useSettings } from '../context/SettingsContext'
import { orderMessage, waLink } from '../lib/whatsapp'
import { shortId } from '../lib/format'
import { WhatsAppIcon } from '../components/BrandIcons'

function Confetti() {
  const colors = ['var(--primary)', 'var(--secondary)', 'var(--accent)', 'var(--primary-dark)']
  return Array.from({ length: 60 }).map((_, i) => (
    <span key={i} className="confetti" style={{
      left: `${Math.random() * 100}vw`, background: colors[i % 4],
      animationDuration: `${2.5 + Math.random() * 2.5}s`, animationDelay: `${Math.random() * .8}s`,
      borderRadius: i % 3 === 0 ? '50%' : '3px',
    }} />
  ))
}

export default function OrderSuccess() {
  const { id } = useParams()
  const s = useSettings()
  const [order] = useState(() => { try { const o = JSON.parse(sessionStorage.getItem('last-order')); return o?.id === id ? o : null } catch { return null } })
  const [show, setShow] = useState(true)
  useEffect(() => { const t = setTimeout(() => setShow(false), 6000); return () => clearTimeout(t) }, [])

  return (
    <div className="container success">
      {show && <Confetti />}
      <span className="big">🎉</span>
      <span className="script" style={{ fontSize: '2rem' }}>¡gracias!</span>
      <h1 style={{ fontSize: 'clamp(2rem,4vw,3rem)' }}>Recibimos tu pedido #{shortId(id)}</h1>
      <p className="muted" style={{ maxWidth: 520, margin: '1rem auto 2rem' }}>
        Te vamos a escribir para confirmar disponibilidad y la forma de pago. Si quieres agilizarlo, mándanos el resumen por WhatsApp 👇
      </p>
      <div style={{ display: 'flex', gap: '.8rem', justifyContent: 'center', flexWrap: 'wrap' }}>
        {order && s.whatsapp && (
          <a className="btn btn-wa" href={waLink(s.whatsapp, orderMessage(order, id))} target="_blank" rel="noreferrer">
            <WhatsAppIcon size={20} /> Enviar por WhatsApp
          </a>
        )}
        <Link to="/cuenta" className="btn btn-outline">Ver mis pedidos</Link>
      </div>
    </div>
  )
}
