export const money = (n) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(Number(n) || 0)

export const toDate = (ts) => (ts?.toDate ? ts.toDate() : ts ? new Date(ts) : null)

export const fecha = (ts, withTime = true) => {
  const d = toDate(ts)
  if (!d) return '—'
  return d.toLocaleDateString('es-CO', {
    day: 'numeric', month: 'short', year: 'numeric',
    ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  })
}

export const slugify = (s = '') =>
  s.toString().normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()
    .replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

export const shortId = (id = '') => id.slice(0, 6).toUpperCase()
