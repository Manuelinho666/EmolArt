import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search } from 'lucide-react'
import { useCollection } from '../lib/useCollection'
import { useCart } from '../context/CartContext'
import ProductCard from '../components/ProductCard'
import { MATERIALS } from '../lib/constants'
import { SkeletonGrid } from '../components/Loader'

export default function Shop() {
  const [params, setParams] = useSearchParams()
  const { data: products, loading } = useCollection('products')
  const { data: cats } = useCollection('categories', { orderBy: ['order', 'asc'] })
  const { favs } = useCart()
  const [q, setQ] = useState('')
  const [sort, setSort] = useState('new')
  const cat = params.get('cat') || ''
  const onlyFavs = params.get('favoritos') === '1'
  const mat = params.get('material') || ''

  const setParam = (k, v) => { const p = new URLSearchParams(params); v ? p.set(k, v) : p.delete(k); setParams(p) }

  const list = useMemo(() => {
    let l = products.filter((p) => p.active !== false)
    if (cat) l = l.filter((p) => p.categoryId === cat)
    if (onlyFavs) l = l.filter((p) => favs.includes(p.id))
    if (mat) l = l.filter((p) => p.material === mat)
    if (q.trim()) {
      const t = q.toLowerCase()
      l = l.filter((p) => (p.name + ' ' + (p.description || '') + ' ' + (p.tags || []).join(' ')).toLowerCase().includes(t))
    }
    const ts = (p) => p.createdAt?.seconds || 0
    const sorters = {
      new: (a, b) => ts(b) - ts(a),
      low: (a, b) => a.price - b.price,
      high: (a, b) => b.price - a.price,
      az: (a, b) => a.name.localeCompare(b.name),
    }
    return [...l].sort(sorters[sort])
  }, [products, cat, onlyFavs, favs, q, sort, mat])

  const count = (id) => products.filter((p) => p.active !== false && p.categoryId === id).length
  const catName = (id) => cats.find((c) => c.id === id)?.name

  return (
    <div className="container">
      <div className="page-title">
        <span className="script" style={{ fontSize: '1.6rem' }}>{onlyFavs ? 'lo que más te gustó' : 'pintado a mano'}</span>
        <h1>{onlyFavs ? 'Tus favoritos 💗' : cat ? catName(cat) || 'Tienda' : 'La tienda'}</h1>
      </div>
      <div className="shop-layout" style={{ paddingBottom: '5rem' }}>
        <aside className="filters">
          <h4>Buscar</h4>
          <div className="search-box field" style={{ marginBottom: 0 }}>
            <Search size={18} />
            <input placeholder="Taza, macramé…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <h4>Categorías</h4>
          <div className="chip-list">
            <button className={`chip ${!cat && !onlyFavs ? 'on' : ''}`} onClick={() => setParams({})}>Todo <span>{products.filter((p) => p.active !== false).length}</span></button>
            {cats.map((c) => (
              <button key={c.id} className={`chip ${cat === c.id ? 'on' : ''}`} onClick={() => setParams({ cat: c.id })}>
                {c.emoji} {c.name} <span>{count(c.id)}</span>
              </button>
            ))}
            <button className={`chip ${onlyFavs ? 'on' : ''}`} onClick={() => setParam('favoritos', onlyFavs ? '' : '1')}>💗 Favoritos <span>{favs.length}</span></button>
          </div>
          <h4>Material</h4>
          <div className="chip-list">
            {Object.entries(MATERIALS).filter(([k]) => products.some((p) => p.active !== false && p.material === k)).map(([k, m]) => (
              <button key={k} className={`chip ${mat === k ? 'on' : ''}`} onClick={() => setParam('material', mat === k ? '' : k)}>
                {m.emoji} {m.label} <span>{products.filter((p) => p.active !== false && p.material === k).length}</span>
              </button>
            ))}
          </div>
        </aside>
        <div>
          <div className="toolbar">
            <span className="muted"><b>{list.length}</b> {list.length === 1 ? 'pieza' : 'piezas'}</span>
            <select className="input" value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="new">Más nuevos</option>
              <option value="low">Precio: menor a mayor</option>
              <option value="high">Precio: mayor a menor</option>
              <option value="az">Nombre A-Z</option>
            </select>
          </div>
          {loading ? <SkeletonGrid /> : list.length === 0 ? (
            <div className="card empty"><span className="e">🔍</span><h3>No encontramos nada</h3><p className="muted">Prueba con otra búsqueda o categoría</p></div>
          ) : (
            <div className="grid-products">
              {list.map((p, i) => <ProductCard key={p.id} p={p} index={i} category={catName(p.categoryId)} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
