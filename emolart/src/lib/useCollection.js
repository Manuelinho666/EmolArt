import { useEffect, useState } from 'react'
import { collection, onSnapshot, query, orderBy as ob, where as wh } from 'firebase/firestore'
import { db, firebaseReady } from '../firebase'

// Escucha una colección en tiempo real. opts: { orderBy: ['campo','desc'], where: ['campo','==',valor], skip }
export function useCollection(name, opts = {}) {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const key = JSON.stringify(opts)

  useEffect(() => {
    if (!firebaseReady || opts.skip) { setLoading(false); return }
    const parts = []
    if (opts.where) parts.push(wh(...opts.where))
    if (opts.orderBy) parts.push(ob(...opts.orderBy))
    const q = query(collection(db, name), ...parts)
    return onSnapshot(q,
      (s) => { setData(s.docs.map((d) => ({ id: d.id, ...d.data() }))); setLoading(false) },
      (e) => { console.error(e); setError(e); setLoading(false) })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name, key])

  return { data, loading, error }
}
