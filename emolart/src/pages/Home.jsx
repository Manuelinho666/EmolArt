import { Link } from 'react-router-dom'
import { ArrowRight, Sparkles } from 'lucide-react'
import { useSettings } from '../context/SettingsContext'
import { useCollection } from '../lib/useCollection'
import ProductCard from '../components/ProductCard'
import Reveal from '../components/Reveal'
import { SkeletonGrid } from '../components/Loader'
import { Splash, Underline, Floaties } from '../components/Decor'
import { WhatsAppIcon } from '../components/BrandIcons'
import { waLink } from '../lib/whatsapp'

// Resalta la última palabra del título con una pincelada
function HeroTitle({ text }) {
  const words = (text || '').trim().split(' ')
  const last = words.pop()
  return <h1>{words.join(' ')} <em>{last}<Underline /></em></h1>
}

export default function Home() {
  const s = useSettings()
  const { data: products, loading } = useCollection('products')
  const { data: cats } = useCollection('categories', { orderBy: ['order', 'asc'] })
  const active = products.filter((p) => p.active !== false)
  const featured = (active.some((p) => p.featured) ? active.filter((p) => p.featured) : active).slice(0, 8)
  const catName = (id) => cats.find((c) => c.id === id)?.name

  return (
    <>
      <section className="hero">
        <Floaties />
        <div className="container hero-grid">
          <div style={{ position: 'relative', zIndex: 2 }}>
            <span className="pill"><Sparkles size={15} /> {s.tagline}</span>
            <HeroTitle text={s.heroTitle} />
            <p className="lead">{s.heroSubtitle}</p>
            <div className="hero-ctas">
              <Link to="/tienda" className="btn">{s.heroCta || 'Ver la tienda'} <ArrowRight size={18} /></Link>
              {s.whatsapp && (
                <a className="btn btn-outline" href={waLink(s.whatsapp, '¡Hola! Quiero un pedido personalizado 🎨')} target="_blank" rel="noreferrer">
                  <WhatsAppIcon size={18} /> Pedido personalizado
                </a>
              )}
            </div>
          </div>
          <div className="hero-visual">
            <Splash color="rgb(var(--accent-rgb) / .55)" size={260} style={{ top: '-8%', right: '-10%' }} />
            <Splash color="rgb(var(--secondary-rgb) / .8)" size={200} style={{ bottom: '-6%', left: '-8%' }} />
            <div className="hero-blob">
              {s.heroImage ? <img src={s.heroImage} alt="" /> : <img className="logo-big" src={s.logoUrl || '/logo.jpg'} alt={s.storeName} />}
            </div>
            <div className="sticker s1"><span className="big">🎨</span> Pintado<br />a mano</div>
            <div className="sticker s2"><span className="big">💝</span> Piezas<br />únicas</div>
          </div>
        </div>
      </section>

      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {Array.from({ length: 2 }).flatMap((_, k) =>
            ['Pintado a mano', '✿', 'Yeso y resina', '✿', 'Macramé artesanal', '✿', 'Hecho con amor', '✿', 'Piezas únicas', '✿', 'Regalos bonitos', '✿'].map((t, i) => <span key={k + '-' + i}>{t}</span>))}
        </div>
      </div>

      <section className="section">
        <div className="container">
          <div className="features">
            {(s.features || []).map((f, i) => (
              <Reveal key={i} className="feature" delay={i * 90}>
                <div className="ico">{f.icon}</div>
                <h3>{f.title}</h3>
                <p className="muted">{f.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {cats.length > 0 && (
        <section className="section" style={{ paddingTop: 0 }}>
          <div className="container">
            <Reveal className="section-head">
              <div><span className="script">explora</span><h2>Categorías</h2></div>
            </Reveal>
            <div className="cats">
              {cats.map((c, i) => (
                <Reveal key={c.id} delay={i * 70}>
                  <Link to={`/tienda?cat=${c.id}`} className="cat-card" style={{ display: 'block' }}>
                    <span className="e">{c.emoji || '🎨'}</span>{c.name}
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section" style={{ paddingTop: cats.length ? '1rem' : 0 }}>
        <div className="container">
          <Reveal className="section-head">
            <div><span className="script">recién pintadas</span><h2>Nuestras favoritas</h2></div>
            <Link to="/tienda" className="btn btn-outline">Ver todo <ArrowRight size={18} /></Link>
          </Reveal>
          {loading ? <SkeletonGrid n={4} /> : featured.length === 0 ? (
            <div className="card center"><span style={{ fontSize: '3rem' }}>🖌️</span><h3>Pronto subiremos productos</h3><p className="muted">Estamos pintando cosas lindas ✨</p></div>
          ) : (
            <div className="grid-products">
              {featured.map((p, i) => <ProductCard key={p.id} p={p} index={i} category={catName(p.categoryId)} />)}
            </div>
          )}
        </div>
      </section>

      <section className="section" id="nosotros">
        <div className="container about">
          <Reveal className="about-img">
            <div className="frame">
              {s.aboutImage ? <img src={s.aboutImage} alt="" /> : <img src={s.logoUrl || '/logo.jpg'} alt="" style={{ width: '75%', height: 'auto', borderRadius: '50%' }} />}
            </div>
          </Reveal>
          <Reveal delay={120}>
            <span className="script" style={{ fontSize: '1.7rem' }}>nuestra historia</span>
            <h2>{s.aboutTitle}</h2>
            <p>{s.aboutText}</p>
            <Link to="/tienda" className="btn">Conoce las piezas <ArrowRight size={18} /></Link>
          </Reveal>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <Reveal className="cta-band">
            <Splash color="rgb(255 255 255 / .5)" size={240} style={{ right: '-60px', top: '-80px' }} />
            <div style={{ position: 'relative' }}>
              <span className="script" style={{ fontSize: '1.6rem' }}>¿tienes una idea?</span>
              <h2>Pintamos tu pieza personalizada: nombres, fechas, mascotas…</h2>
            </div>
            {s.whatsapp && (
              <a className="btn btn-wa" style={{ position: 'relative' }} href={waLink(s.whatsapp, '¡Hola! Quiero cotizar una pieza personalizada 🎨')} target="_blank" rel="noreferrer">
                <WhatsAppIcon size={20} /> Escríbenos
              </a>
            )}
          </Reveal>
        </div>
      </section>
    </>
  )
}
