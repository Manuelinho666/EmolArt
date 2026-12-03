import { Link } from 'react-router-dom'
export default function NotFound() {
  return (
    <div className="container empty" style={{ padding: '6rem 0' }}>
      <span className="e">🏺</span>
      <h1>Ups, esta página se rompió</h1>
      <p className="muted" style={{ margin: '.6rem 0 1.5rem' }}>Como una taza que se cae… pero tranqui, la tienda sigue intacta.</p>
      <Link to="/" className="btn">Volver al inicio</Link>
    </div>
  )
}
