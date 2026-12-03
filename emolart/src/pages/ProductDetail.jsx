import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { doc, getDoc } from 'firebase/firestore'
import { Heart, Minus, Plus, ShoppingBag, Truck, Gift, Brush, Sparkles } from 'lucide-react'
import { db } from '../firebase'
import { useCart } from '../context/CartContext'
import { useSettings } from '../context/SettingsContext'
import { useCollection } from '../lib/useCollection'
import { money } from '../lib/format'
import { MATERIALS } from '../lib/constants'
import Loader from '../components/Loader'
import ProductCard from '../components/ProductCard'
import { WhatsAppIcon } from '../components/BrandIcons'
import { waLink } from '../lib/whatsapp'

export default function ProductDetail() {
  const { id } = useParams()
  const [p, setP] = useState(undefined)
  const [img, setImg] = useState(0)
  const [qty, setQty] = useState(1)
  const [zoom, setZoom] = useState(false)
  const [origin, setOrigin] = useState('50% 50%')
  const { add, favs, toggleFav } = useCart()
  const s = useSettings()
  const { data: all } = useCollection('products')
  const { data: cats } = useCollection('categories')

  useEffect(() => {
    setP(undefined); setImg(0); setQty(1); window.scrollTo(0, 0)
    getDoc(doc(db, 'products', id)).then((d) => setP(d.exists() ? { id: d.id, ...d.data() } : null)).catch(() => setP(null))
  }, [id])

  if (p === undefined) return <Loader />
  if (!p || p.active === false) return (
    <div className="container empty" style={{ padding: '5rem 0' }}><span className="e">🫙</span><h2>Este producto no existe</h2>
      <Link to="/tienda" className="btn" style={{ marginTop: '1rem' }}>Volver a la tienda</Link></div>
  )

  const cat = cats.find((c) => c.id === p.categoryId)
  const out = (p.stock ?? 1) <= 0
  const fav = favs.includes(p.id)
  const related = all.filter((x) => x.id !== p.id && x.active !== false && x.categoryId === p.categoryId).slice(0, 4)
  const images = p.images?.length ? p.images : []
  const mat = MATERIALS[p.material]

  return (
    <div className="container">
      <div className="pdetail">
        <div>
          <div className="gallery-main" onClick={() => images[img] && setZoom(true)}
            onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`) }}>
            {images[img] ? <img src={images[img]} alt={p.name} style={{ transformOrigin: origin }}
              onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.5)')}
              onMouseLeave={(e) => (e.currentTarget.style.transform = '')} /> :
              <div style={{ height: '100%', display: 'grid', placeItems: 'center', fontSize: '5rem' }}>🎨</div>}
          </div>
          {images.length > 1 && (
            <div className="thumbs">
              {images.map((u, i) => <button key={i} className={i === img ? 'on' : ''} onClick={() => setImg(i)}><img src={u} alt="" /></button>)}
            </div>
          )}
        </div>
        <div>
          <div className="breadcrumbs"><Link to="/tienda">Tienda</Link> / {cat && <><Link to={`/tienda?cat=${cat.id}`}>{cat.name}</Link> /</>} <span>{p.name}</span></div>
          <h1>{p.name}</h1>
          <div className="price">{money(p.price)}{p.comparePrice > p.price && <s>{money(p.comparePrice)}</s>}</div>
          {mat && <div style={{ marginTop: '.6rem', fontWeight: 700 }}>{mat.emoji} Material: {mat.label}</div>}
          {(p.tags || []).length > 0 && (
            <div style={{ display: 'flex', gap: '.4rem', flexWrap: 'wrap', marginTop: '.8rem' }}>
              {p.tags.map((t) => <span key={t} className="tag" style={{ background: 'var(--secondary-soft)' }}>{t}</span>)}
            </div>
          )}
          <p className="desc">{p.description}</p>
          <p style={{ fontWeight: 700 }}>
            {out ? '😢 Agotado por ahora' : p.stock <= 3 ? `🔥 ¡Solo quedan ${p.stock}!` : '✅ Disponible'}
          </p>
          <div className="buy-row">
            {!out && (
              <div className="qty">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))}><Minus size={16} /></button>
                <span>{qty}</span>
                <button onClick={() => setQty((q) => Math.min(p.stock ?? 99, q + 1))}><Plus size={16} /></button>
              </div>
            )}
            <button className="btn" disabled={out} onClick={() => add(p, qty)}><ShoppingBag size={18} /> Agregar al carrito</button>
            <button className={`icon-btn fav-btn ${fav ? 'on' : ''}`} style={{ position: 'static', boxShadow: 'var(--shadow)' }} onClick={() => toggleFav(p.id)}><Heart size={20} /></button>
          </div>
          {s.whatsapp && (
            <a className="btn btn-outline btn-sm" href={waLink(s.whatsapp, `¡Hola! Tengo una pregunta sobre "${p.name}" 🎨`)} target="_blank" rel="noreferrer">
              <WhatsAppIcon size={16} /> Preguntar por WhatsApp
            </a>
          )}
          <div className="perks">
            <div><Brush size={20} /> Pintado a mano — los colores pueden variar un poquito de la foto</div>
            <div><Truck size={20} /> Envío {s.freeShippingFrom > 0 ? `gratis desde ${money(s.freeShippingFrom)}` : 'a toda Colombia'}</div>
            <div><Gift size={20} /> Empaque de regalo incluido</div>
            {mat?.care && <div style={{ alignItems: 'start' }}><Sparkles size={20} style={{ flexShrink: 0 }} /> <span><b>Cuidados:</b> {mat.care}</span></div>}
          </div>
        </div>
      </div>
      {related.length > 0 && (
        <section style={{ paddingBottom: '4rem' }}>
          <div className="section-head"><div><span className="script">también te puede gustar</span><h2>Más de {cat?.name}</h2></div></div>
          <div className="grid-products">{related.map((r, i) => <ProductCard key={r.id} p={r} index={i} category={cat?.name} />)}</div>
        </section>
      )}
      {zoom && <div className="lightbox" onClick={() => setZoom(false)}><img src={images[img]} alt="" /></div>}
    </div>
  )
}
