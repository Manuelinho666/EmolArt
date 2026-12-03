import { useState } from 'react'
import { addDoc, collection, deleteDoc, doc, serverTimestamp, updateDoc } from 'firebase/firestore'
import { Plus, Trash2, ArrowUp, ArrowDown, Check } from 'lucide-react'
import { db } from '../../firebase'
import { useCollection } from '../../lib/useCollection'
import { useToast } from '../../context/ToastContext'

const EMOJIS = ['☕', '🍽️', '🧶', '🪴', '🏺', '🎨', '🕯️', '🌸', '🎁', '🌿', '🖼️', '💍', '🐱', '⭐']

export default function Categories() {
  const { data: cats } = useCollection('categories', { orderBy: ['order', 'asc'] })
  const { data: products } = useCollection('products')
  const toast = useToast()
  const [name, setName] = useState('')
  const [emoji, setEmoji] = useState('🎨')
  const [editing, setEditing] = useState({})

  const add = async (e) => {
    e.preventDefault()
    if (!name.trim()) return
    await addDoc(collection(db, 'categories'), { name: name.trim(), emoji, order: (cats.at(-1)?.order || 0) + 1, createdAt: serverTimestamp() })
    setName(''); toast('Categoría creada')
  }
  const move = async (i, dir) => {
    const a = cats[i], b = cats[i + dir]
    if (!b) return
    await Promise.all([updateDoc(doc(db, 'categories', a.id), { order: b.order }), updateDoc(doc(db, 'categories', b.id), { order: a.order })])
  }
  const remove = async (c) => {
    const n = products.filter((p) => p.categoryId === c.id).length
    if (!confirm(n ? `"${c.name}" tiene ${n} productos. Quedarán sin categoría. ¿Borrar?` : `¿Borrar "${c.name}"?`)) return
    await deleteDoc(doc(db, 'categories', c.id)); toast('Categoría eliminada')
  }
  const saveName = async (c) => {
    await updateDoc(doc(db, 'categories', c.id), { name: editing[c.id] })
    setEditing((e) => { const x = { ...e }; delete x[c.id]; return x }); toast('Guardado')
  }

  return (
    <>
      <div className="admin-head"><h1>Categorías</h1></div>
      <form className="card" onSubmit={add} style={{ marginBottom: '1.5rem' }}>
        <div className="field"><label>Nueva categoría</label>
          <div style={{ display: 'flex', gap: '.6rem', flexWrap: 'wrap' }}>
            <input className="input" style={{ flex: 1, minWidth: 200 }} value={name} onChange={(e) => setName(e.target.value)} placeholder="Ej: Tazas" />
            <button className="btn"><Plus size={18} /> Agregar</button>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '.3rem', flexWrap: 'wrap' }}>
          {EMOJIS.map((e) => (
            <button type="button" key={e} onClick={() => setEmoji(e)} className="icon-btn"
              style={{ fontSize: '1.4rem', background: emoji === e ? 'var(--primary-soft)' : '', outline: emoji === e ? '2px solid var(--primary)' : '' }}>{e}</button>
          ))}
        </div>
      </form>
      <div className="table-wrap">
        <table style={{ minWidth: 480 }}>
          <thead><tr><th>Orden</th><th>Categoría</th><th>Productos</th><th></th></tr></thead>
          <tbody>
            {cats.map((c, i) => (
              <tr key={c.id}>
                <td><div className="actions">
                  <button className="icon-btn" disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp size={16} /></button>
                  <button className="icon-btn" disabled={i === cats.length - 1} onClick={() => move(i, 1)}><ArrowDown size={16} /></button>
                </div></td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem' }}>
                    <span style={{ fontSize: '1.5rem' }}>{c.emoji}</span>
                    <input className="input" style={{ maxWidth: 260, padding: '.5rem .8rem' }} value={editing[c.id] ?? c.name}
                      onChange={(e) => setEditing({ ...editing, [c.id]: e.target.value })} />
                    {editing[c.id] !== undefined && editing[c.id] !== c.name && <button className="icon-btn" onClick={() => saveName(c)}><Check size={18} /></button>}
                  </div>
                </td>
                <td>{products.filter((p) => p.categoryId === c.id).length}</td>
                <td><button className="icon-btn" onClick={() => remove(c)}><Trash2 size={17} /></button></td>
              </tr>
            ))}
            {cats.length === 0 && <tr><td colSpan={4} className="center muted" style={{ padding: '2rem' }}>Crea tu primera categoría arriba ☝️</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  )
}
