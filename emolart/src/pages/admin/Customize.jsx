import { useEffect, useState } from 'react'
import { doc, setDoc } from 'firebase/firestore'
import { Save, RotateCcw, Plus, Trash2, ExternalLink } from 'lucide-react'
import { db } from '../../firebase'
import { useSettings, applyColors } from '../../context/SettingsContext'
import { useToast } from '../../context/ToastContext'
import { PALETTES, DEFAULT_SETTINGS } from '../../lib/constants'
import ImageUploader from '../../components/ImageUploader'

const COLOR_LABELS = { primary: 'Principal', secondary: 'Secundario', accent: 'Acento', bg: 'Fondo', text: 'Texto' }

export default function Customize() {
  const saved = useSettings()
  const toast = useToast()
  const [s, setS] = useState(saved)
  const [busy, setBusy] = useState(false)
  const [dirty, setDirty] = useState(false)

  useEffect(() => { if (!dirty) setS(saved) }, [saved, dirty])
  useEffect(() => { applyColors(s.colors) }, [s.colors])            // vista previa en vivo
  useEffect(() => () => applyColors(saved.colors), [saved.colors])  // si sales sin guardar, vuelve

  const upd = (patch) => { setS((x) => ({ ...x, ...patch })); setDirty(true) }
  const set = (k) => (e) => upd({ [k]: e.target.type === 'number' ? Number(e.target.value) : e.target.value })
  const setColor = (k, v) => upd({ colors: { ...s.colors, [k]: v } })
  const setFeature = (i, k, v) => upd({ features: s.features.map((f, j) => (j === i ? { ...f, [k]: v } : f)) })

  const save = async () => {
    setBusy(true)
    try {
      await setDoc(doc(db, 'settings', 'site'), { ...s, whatsapp: String(s.whatsapp).replace(/\D/g, '') }, { merge: true })
      setDirty(false); toast('¡Página actualizada! ✨')
    } catch (e) { console.error(e); toast('No se pudo guardar', 'error') }
    setBusy(false)
  }

  return (
    <>
      <div className="admin-head">
        <div><h1>Personalizar página</h1><p className="muted">Los colores se previsualizan en vivo mientras los cambias</p></div>
        <a className="btn btn-outline" href="/" target="_blank" rel="noreferrer"><ExternalLink size={17} /> Ver tienda</a>
      </div>

      <div className="card" style={{ marginBottom: '1.4rem' }}>
        <h3 style={{ marginBottom: '1rem' }}>🎨 Colores</h3>
        <div className="palette-grid">
          {PALETTES.map((p) => {
            const on = ['primary', 'secondary', 'accent', 'bg'].every((k) => s.colors[k]?.toLowerCase() === p[k].toLowerCase())
            return (
              <button key={p.name} className={`palette ${on ? 'on' : ''}`} onClick={() => upd({ colors: { primary: p.primary, secondary: p.secondary, accent: p.accent, bg: p.bg, text: p.text } })}>
                <div className="sw">{['primary', 'secondary', 'accent', 'bg'].map((k) => <span key={k} style={{ background: p[k] }} />)}</div>
                {p.name}
              </button>
            )
          })}
        </div>
        <div className="color-row">
          {Object.entries(COLOR_LABELS).map(([k, l]) => (
            <label key={k} className="color-field">
              <input type="color" value={s.colors[k]} onChange={(e) => setColor(k, e.target.value)} />
              <span>{l}<br /><span className="muted">{s.colors[k]}</span></span>
            </label>
          ))}
        </div>
      </div>

      <div className="settings-grid">
        <div className="card">
          <h3>🏷️ Marca</h3>
          <div className="field"><label>Logo</label><ImageUploader multiple={false} folder="brand" value={s.logoUrl === '/logo.jpg' ? '' : s.logoUrl} onChange={(v) => upd({ logoUrl: v || '/logo.jpg' })} /></div>
          <div className="field"><label>Nombre de la tienda</label><input value={s.storeName} onChange={set('storeName')} /></div>
          <div className="field"><label>Eslogan</label><input value={s.tagline} onChange={set('tagline')} /></div>
          <div className="field"><label>Barra de anuncio (arriba)</label><input value={s.announcement} onChange={set('announcement')} placeholder="Déjalo vacío para ocultarla" /></div>
        </div>

        <div className="card">
          <h3>✨ Portada (inicio)</h3>
          <div className="field"><label>Título grande (la última palabra queda subrayada)</label><input value={s.heroTitle} onChange={set('heroTitle')} /></div>
          <div className="field"><label>Texto debajo</label><textarea rows={3} value={s.heroSubtitle} onChange={set('heroSubtitle')} /></div>
          <div className="field"><label>Texto del botón</label><input value={s.heroCta} onChange={set('heroCta')} /></div>
          <div className="field"><label>Foto de portada (si no pones, sale el logo)</label><ImageUploader multiple={false} folder="brand" value={s.heroImage} onChange={(v) => upd({ heroImage: v })} /></div>
        </div>

        <div className="card">
          <h3>💗 Sección "Nosotros"</h3>
          <div className="field"><label>Título</label><input value={s.aboutTitle} onChange={set('aboutTitle')} /></div>
          <div className="field"><label>Texto</label><textarea rows={5} value={s.aboutText} onChange={set('aboutText')} /></div>
          <div className="field"><label>Foto</label><ImageUploader multiple={false} folder="brand" value={s.aboutImage} onChange={(v) => upd({ aboutImage: v })} /></div>
        </div>

        <div className="card">
          <h3>📞 Contacto</h3>
          <div className="field"><label>WhatsApp (con 57 adelante)</label><input value={s.whatsapp} onChange={set('whatsapp')} placeholder="573001234567" /></div>
          <div className="field"><label>Instagram (sin @)</label><input value={s.instagram} onChange={set('instagram')} /></div>
          <div className="field"><label>Correo</label><input type="email" value={s.email} onChange={set('email')} /></div>
          <div className="field"><label>Ciudad</label><input value={s.city} onChange={set('city')} /></div>
        </div>

        <div className="card">
          <h3>🚚 Envío y pago</h3>
          <div className="row">
            <div className="field"><label>Costo de envío</label><input type="number" min="0" step="500" value={s.shippingCost} onChange={set('shippingCost')} /></div>
            <div className="field"><label>Envío gratis desde (0 = nunca)</label><input type="number" min="0" step="1000" value={s.freeShippingFrom} onChange={set('freeShippingFrom')} /></div>
          </div>
          <div className="field"><label>Instrucciones de pago (salen en el checkout)</label><textarea rows={4} value={s.paymentInfo} onChange={set('paymentInfo')} /></div>
        </div>

        <div className="card">
          <h3>🌟 Beneficios (tarjetas del inicio)</h3>
          {(s.features || []).map((f, i) => (
            <div key={i} style={{ display: 'grid', gridTemplateColumns: '56px 1fr auto', gap: '.5rem', marginBottom: '.7rem', alignItems: 'start' }}>
              <input className="input" style={{ textAlign: 'center', fontSize: '1.3rem', padding: '.5rem' }} value={f.icon} onChange={(e) => setFeature(i, 'icon', e.target.value)} />
              <div style={{ display: 'grid', gap: '.4rem' }}>
                <input className="input" value={f.title} onChange={(e) => setFeature(i, 'title', e.target.value)} placeholder="Título" />
                <input className="input" value={f.text} onChange={(e) => setFeature(i, 'text', e.target.value)} placeholder="Texto" />
              </div>
              <button className="icon-btn" onClick={() => upd({ features: s.features.filter((_, j) => j !== i) })}><Trash2 size={17} /></button>
            </div>
          ))}
          {(s.features || []).length < 8 && (
            <button className="btn btn-soft btn-sm" onClick={() => upd({ features: [...(s.features || []), { icon: '🌸', title: '', text: '' }] })}><Plus size={16} /> Agregar</button>
          )}
        </div>
      </div>

      <div className="save-bar">
        <div style={{ display: 'flex', gap: '.6rem', background: 'var(--white)', padding: '.6rem', borderRadius: 999, boxShadow: 'var(--shadow-lg)' }}>
          <button className="btn btn-outline btn-sm" onClick={() => { if (confirm('¿Volver todo a los valores originales? (no se guarda hasta que le des Guardar)')) upd({ ...DEFAULT_SETTINGS }) }}><RotateCcw size={16} /> Restablecer</button>
          <button className="btn" onClick={save} disabled={busy || !dirty}><Save size={18} /> {busy ? 'Guardando…' : dirty ? 'Guardar cambios' : 'Todo guardado'}</button>
        </div>
      </div>
    </>
  )
}
