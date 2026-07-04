import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../api/client'
import { useAuth } from '../auth/AuthContext'
import { getErrorMessage } from '../lib/errors'

function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!form.email || !form.password) {
      setError('Email y contraseña son obligatorios.')
      return
    }
    setLoading(true)
    try {
      const res = await api.post<{ token: string }>('/auth/login', form)
      login(res.data.token)
      navigate('/')
    } catch (err) {
      setError(getErrorMessage(err, 'Credenciales incorrectas.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card">
      <h1>Iniciar sesión</h1>
      <form onSubmit={handleSubmit} className="form">
        <label>
          Email
          <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="ana@uber.com" />
        </label>
        <label>
          Contraseña
          <input name="password" type="password" value={form.password} onChange={handleChange} placeholder="pass123" />
        </label>
        {error && <p className="alert alert-error">{error}</p>}
        <button className="btn btn-primary" type="submit" disabled={loading}>
          {loading ? 'Ingresando...' : 'Ingresar'}
        </button>
      </form>
      <p className="switch">¿No tienes cuenta? <Link to="/register">Regístrate</Link></p>
    </div>
  )
}

export default LoginPage
