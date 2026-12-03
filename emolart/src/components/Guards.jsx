import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Loader from './Loader'

export function RequireAuth({ children }) {
  const { user, loading } = useAuth()
  const loc = useLocation()
  if (loading) return <Loader />
  if (!user) return <Navigate to="/login" state={{ from: loc.pathname }} replace />
  return children
}
export function RequireAdmin({ children }) {
  const { user, isAdmin, loading } = useAuth()
  if (loading) return <Loader />
  if (!user) return <Navigate to="/login" state={{ from: '/admin' }} replace />
  if (!isAdmin) return (
    <div className="auth-wrap"><div className="card center" style={{ maxWidth: 480 }}>
      <div style={{ fontSize: '3rem' }}>🔒</div>
      <h2>Solo para administradores</h2>
      <p className="muted" style={{ marginTop: '.6rem' }}>Tu cuenta ({user.email}) no tiene permisos de admin. Mira el README para activar tu usuario como admin.</p>
    </div></div>
  )
  return children
}
