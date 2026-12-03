import { Link } from 'react-router-dom'
import { Heart, ShoppingBag } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'
import { money } from '../lib/format'
import { MATERIALS } from '../lib/constants'

export default function ProductCard({ p, category, index = 0 }) {
  const { add, favs, toggleFav } = useCart()
  const toast = useToast()
  const fav = favs.includes(p.id)
  const out = (p.stock ?? 1) <= 0
  const sale = p.comparePrice && p.comparePrice > p.price
  return (
    <article className="pcard" style={{ animationDelay: `${Math.min(index, 10) * 60}ms` }}>
      <Link to={`/producto/${p.id}`} className="pcard-img">
        {p.images?.[0] ? <img src={p.images[0]} alt={p.name} loading="lazy" /> : <div style={{ height: '100%', display: 'grid', placeItems: 'center', fontSize: '3rem' }}>🎨</div>}
        {p.images?.[1] && <img className="alt" src={p.images[1]} alt="" loading="lazy" />}
        <div className="pcard-tags">
          {sale && <span className="tag sale">-{Math.round((1 - p.price / p.comparePrice) * 100)}%</span>}
          {out && <span className="tag out">Agotado</span>}
          {p.featured && !out && <span className="tag">⭐ Favorito</span>}
        </div>
      </Link>
      <button className={`fav-btn ${fav ? 'on' : ''}`} aria-label="Favorito"
        onClick={() => { toggleFav(p.id); toast(fav ? 'Quitado de favoritos' : 'Guardado en favoritos 💗') }}>
        <Heart size={19} />
      </button>
      {!out && (
        <div className="quick-add">
          <button className="btn btn-block btn-sm" onClick={() => add(p)}><ShoppingBag size={16} /> Agregar</button>
        </div>
      )}
      <div className="pcard-body">
        {(category || MATERIALS[p.material]) && <span className="pcard-cat">{[category, MATERIALS[p.material]?.label].filter(Boolean).join(' · ')}</span>}
        <Link to={`/producto/${p.id}`} className="pcard-name">{p.name}</Link>
        <span className="price">{money(p.price)}{sale && <s>{money(p.comparePrice)}</s>}</span>
      </div>
    </article>
  )
}
