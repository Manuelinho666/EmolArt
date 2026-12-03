import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useSettings } from '../context/SettingsContext'
import { useToast } from '../context/ToastContext'
import { GoogleIcon } from '../components/BrandIcons'

const ERR = {
  'auth/invalid-credential': 'Correo o contraseña incorrectos',
  'auth/user-not-found': 'No existe una cuenta con ese correo',
  'auth/wrong-password': 'Contraseña incorrecta',
  'auth/email-already-in-use': 'Ese correo ya tiene cuenta, inicia sesión',
  'auth/weak-password': 'La contraseña debe tener mínimo 6 caracteres',
  'auth/invalid-email': 'El correo no es válido',
  'auth/popup-closed-by-user': 'Cerraste la ventana de Google',
  'auth/too-many-requests': 'Demasiados intentos, espera un momento',
}

export default function Login() {
  const { login, register, loginGoogle, resetPassword } = useAuth()
  const s = useSettings()
  const toast = useToast()
  const nav = useNavigate()
  const loc = useLocation()
  const [mode, setMode] = useState('login')
  const [f, setF] = useState({ name: '', email: '', password: '', phone: '' })
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const back = loc.state?.from || '/'
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const run = async (fn) => {
    setErr(''); setBusy(true)
    try { await fn(); nav(back, { replace: true }) }
    catch (e) { console.error(e); setErr(ERR[e.code] || 'Algo salió mal, intenta de nuevo') }
    finally { setBusy(false) }
  }
  const submit = (e) => {
    e.preventDefault()
    run(() => (mode === 'login' ? login(f.email, f.password) : register(f)))
  }
  const forgot = async () => {
    if (!f.email) return setErr('Escribe tu correo primero')
    try { await resetPassword(f.email); toast('Te enviamos un correo para cambiar la contraseña') }
    catch (e) { setErr(ERR[e.code] || 'No se pudo enviar el correo') }
  }

  return (
    <div className="auth-wrap">
      <div className="card auth-card" style={{ marginTop: '3rem' }}>
        <img className="logo" src={s.logoUrl || '/logo.jpg'} alt="" />
        <span className="script" style={{ fontSize: '1.6rem' }}>{mode === 'login' ? '¡hola de nuevo!' : 'bienvenid@'}</span>
        <h2>{mode === 'login' ? 'Inicia sesión' : 'Crea tu cuenta'}</h2>
        <form onSubmit={submit}>
          {err && <div className="error-msg">{err}</div>}
          {mode === 'register' && (
            <>
              <div className="field"><label>Nombre</label><input required value={f.name} onChange={set('name')} /></div>
              <div className="field"><label>Celular</label><input type="tel" value={f.phone} onChange={set('phone')} placeholder="Opcional" /></div>
            </>
          )}
          <div className="field"><label>Correo</label><input required type="email" value={f.email} onChange={set('email')} autoComplete="email" /></div>
          <div className="field"><label>Contraseña</label><input required type="password" minLength={6} value={f.password} onChange={set('password')} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} /></div>
          <button className="btn btn-block" disabled={busy}>{busy ? 'Un momento…' : mode === 'login' ? 'Entrar' : 'Crear cuenta'}</button>
          <div className="divider">o</div>
          <button type="button" className="btn btn-outline btn-block" onClick={() => run(loginGoogle)} disabled={busy}><GoogleIcon /> Continuar con Google</button>
        </form>
        <p style={{ marginTop: '1.4rem', fontSize: '.92rem' }}>
          {mode === 'login' ? (
            <>¿No tienes cuenta? <button className="script" style={{ fontSize: '1.3rem' }} onClick={() => setMode('register')}>Regístrate</button>
              <br /><button className="muted" style={{ fontSize: '.85rem', marginTop: '.3rem' }} onClick={forgot}>Olvidé mi contraseña</button></>
          ) : (
            <>¿Ya tienes cuenta? <button className="script" style={{ fontSize: '1.3rem' }} onClick={() => setMode('login')}>Inicia sesión</button></>
          )}
        </p>
      </div>
    </div>
  )
}
