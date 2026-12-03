import { useMemo, useState } from 'react'
import { addDoc, collection, deleteDoc, doc, serverTimestamp, updateDoc } from 'firebase/firestore'
import { Plus, Pencil, Trash2, X, Search, Copy } from 'lucide-react'
import { db } from '../../firebase'
import { useCollection } from '../../lib/useCollection'
import { money } from '../../lib/format'
import { MATERIALS } from '../../lib/constants'
import { useToast } from '../../context/ToastContext'
import ImageUploader from '../../components/ImageUploader'
import Loader from '../../components/Loader'

const EMPTY = { name: '', description: '', price: '', comparePrice: '', categoryId: '', images: [], stock: 1, material: 'yeso', featured: false, active: true, tags: 'Pintado a mano' }

function ProductForm({ initial, cats, onClose }) {
  const toast = useToast()
  const [f, setF] = useState(() => initial ? { ...EMPTY, ...initial, tags: (initial.tags || []).join(', '), comparePrice: initial.comparePrice || '' } : EMPTY)
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })

  const save = async (e) => {
    e.preventDefault()
    setBusy(true)
    const data = {
      name: f.name.trim(), description: f.description, price: Number(f.price) || 0,
      comparePrice: f.comparePrice ? Number(f.comparePrice) : null, categoryId: f.categoryId,
      images: f.images, stock: Number(f.stock) || 0, material: f.material, featured: f.featured, active: f.active,
      tags: f.tags.split(',').map((t) => t.trim()).filter(Boolean), updatedAt: serverTimestamp(),
    }
    try {
      if (initial?.id) await updateDoc(doc(db, 'products', initial.id), data)
      else await addDoc(collection(db, 'products'), { ...data, createdAt: serverTimestamp() })
      toast(initial?.id ? 'Producto actualizado' : 'Producto creado 🎉')
      onClose()
    } catch (err) { console.error(err); toast('No se pudo guardar', 'error') }
    setBusy(false)
  }

  return (
    <div className="modal-bg" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className="modal" onSubmit={save}>
        <div className="modal-head"><h2>{initial?.id ? 'Editar producto' : 'Nuevo producto'}</h2><button type="button" className="icon-btn" onClick={onClose}><X /></button></div>
        <div className="field"><label>Fotos (la primera es la principal; doble clic para cambiarla)</label>
          <ImageUploader value={f.images} onChange={(images) => setF((x) => ({ ...x, images }))} />
        </div>
        <div className="field"><label>Nombre</label><input required value={f.name} onChange={set('name')} placeholder="Taza Flores Rosadas" /></div>
        <div className="field"><label>Descripción</label><textarea rows={4} value={f.description} onChange={set('description')} placeholder="Medidas, materiales, cuidados…" /></div>
        <div className="row">
          <div className="field"><label>Precio (COP)</label><input required type="number" min="0" step="100" value={f.price} onChange={set('price')} /></div>
          <div className="field"><label>Precio antes (opcional, para mostrar descuento)</label><input type="number" min="0" step="100" value={f.comparePrice} onChange={set('comparePrice')} /></div>
        </div>
        <div className="row">
          <div className="field"><label>Categoría</label>
            <select value={f.categoryId} onChange={set('categoryId')}>
              <option value="">Sin categoría</option>
              {cats.map((c) => <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>)}
            </select>
          </div>
          <div className="field"><label>Unidades disponibles</label><input type="number" min="0" value={f.stock} onChange={set('stock')} /></div>
        </div>
        <div className="field"><label>Material</label>
          <div className="filter-pills" style={{ marginBottom: 0 }}>
            {Object.entries(MATERIALS).map(([k, m]) => (
              <button type="button" key={k} className={f.material === k ? 'on' : ''} onClick={() => setF({ ...f, material: k })}>{m.emoji} {m.label}</button>
            ))}
          </div>
        </div>
        <div className="field"><label>Etiquetas (separadas por coma)</label><input value={f.tags} onChange={set('tags')} placeholder="Pintado a mano, Personalizable" /></div>
        <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', margin: '.5rem 0 1.5rem' }}>
          <label className="check"><input type="checkbox" checked={f.active} onChange={set('active')} /> Visible en la tienda</label>
          <label className="check"><input type="checkbox" checked={f.featured} onChange={set('featured')} /> ⭐ Destacado en inicio</label>
        </div>
        <div style={{ display: 'flex', gap: '.6rem', justifyContent: 'flex-end' }}>
          <button type="button" className="btn btn-outline" onClick={onClose}>Cancelar</button>
          <button className="btn" disabled={busy}>{busy ? 'Guardando…' : 'Guardar'}</button>
        </div>
      </form>
    </div>
  )
}

export default function Products() {
  const { data: products, loading } = useCollection('products', { orderBy: ['createdAt', 'desc'] })
  const { data: cats } = useCollection('categories', { orderBy: ['order', 'asc'] })
  const toast = useToast()
  const [edit, setEdit] = useState(null)
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('')

  const list = useMemo(() => products.filter((p) =>
    (!cat || p.categoryId === cat) && (!q || p.name.toLowerCase().includes(q.toLowerCase()))), [products, q, cat])

  const toggle = (p, k) => updateDoc(doc(db, 'products', p.id), { [k]: !(p[k] ?? (k === 'active')) })
  const remove = async (p) => {
    if (!confirm(`¿Borrar "${p.name}"? No se puede deshacer.`)) return
    await deleteDoc(doc(db, 'products', p.id)); toast('Producto eliminado')
  }
  const duplicate = async (p) => {
    const { id, ...rest } = p
    await addDoc(collection(db, 'products'), { ...rest, name: p.name + ' (copia)', active: false, createdAt: serverTimestamp(), updatedAt: serverTimestamp() })
    toast('Producto duplicado (quedó oculto)')
  }

  return (
    <>
      <div className="admin-head">
        <div><h1>Productos</h1><p className="muted">{products.length} en total</p></div>
        <button className="btn" onClick={() => setEdit({})}><Plus size={18} /> Nuevo producto</button>
      </div>
      <div className="toolbar">
        <div className="search-box field" style={{ marginBottom: 0, flex: '1 1 240px', maxWidth: 360 }}>
          <Search size={18} /><input placeholder="Buscar producto" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <select className="input" style={{ width: 'auto' }} value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="">Todas las categorías</option>
          {cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>
      {loading ? <Loader /> : (
        <div className="table-wrap">
          <table>
            <thead><tr><th></th><th>Producto</th><th>Precio</th><th>Stock</th><th>Visible</th><th>Destacado</th><th></th></tr></thead>
            <tbody>
              {list.map((p) => (
                <tr key={p.id}>
                  <td>{p.images?.[0] ? <img className="thumb" src={p.images[0]} alt="" /> : <div className="thumb" />}</td>
                  <td><b>{p.name}</b><div className="muted" style={{ fontSize: '.8rem' }}>{cats.find((c) => c.id === p.categoryId)?.name || 'Sin categoría'}{p.material && MATERIALS[p.material] ? ` · ${MATERIALS[p.material].label}` : ''}</div></td>
                  <td>{money(p.price)}</td>
                  <td><b style={{ color: (p.stock ?? 0) <= 2 ? '#c25b5b' : 'inherit' }}>{p.stock ?? 0}</b></td>
                  <td><button className={`switch ${p.active !== false ? 'on' : ''}`} onClick={() => toggle(p, 'active')} aria-label="Visible" /></td>
                  <td><button className={`switch ${p.featured ? 'on' : ''}`} onClick={() => toggle(p, 'featured')} aria-label="Destacado" /></td>
                  <td><div className="actions">
                    <button className="icon-btn" title="Editar" onClick={() => setEdit(p)}><Pencil size={17} /></button>
                    <button className="icon-btn" title="Duplicar" onClick={() => duplicate(p)}><Copy size={17} /></button>
                    <button className="icon-btn" title="Borrar" onClick={() => remove(p)}><Trash2 size={17} /></button>
                  </div></td>
                </tr>
              ))}
              {list.length === 0 && <tr><td colSpan={7} className="center muted" style={{ padding: '2.5rem' }}>No hay productos aquí todavía 🎨</td></tr>}
            </tbody>
          </table>
        </div>
      )}
      {edit && <ProductForm initial={edit.id ? edit : null} cats={cats} onClose={() => setEdit(null)} />}
    </>
  )
}
