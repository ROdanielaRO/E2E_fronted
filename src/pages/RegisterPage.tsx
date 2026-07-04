import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../api/client'
import { useAuth } from '../auth/AuthContext'
import { getErrorMessage } from '../lib/errors'
import type { Role } from '../types'

function RegisterPage() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    role: 'PASSENGER' as Role,
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!form.firstName || !form.lastName || !form.email || !form.password) {
      setError('Todos los campos son obligatorios.')
      return
    }
    if (form.password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.')
      return
    }
    setLoading(true)
    try {
      const res = await api.post<{ token: string }>('/auth/register', form)
      login(res.data.token)
      navigate('/')
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo completar el registro.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card">
      <h1>Crear cuenta</h1>
      <form onSubmit={handleSubmit} className="form">
        <label>
          Nombre
          <input name="firstName" value={form.firstName} onChange={handleChange} placeholder="Ana" />
        </label>
        <label>
          Apellido
          <input name="lastName" value={form.lastName} onChange={handleChange} placeholder="Garcia" />
        </label>
        <label>
          Email
          <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="tucorreo@ejemplo.com" />
        </label>
        <label>
          Contraseña
          <input name="password" type="password" value={form.password} onChange={handleChange} placeholder="Mínimo 6 caracteres" />
        </label>
        <label>
          Quiero registrarme como
          <select name="role" value={form.role} onChange={handleChange}>
            <option value="PASSENGER">Pasajero</option>
            <option value="DRIVER">Conductor</option>
          </select>
        </label>
        {error && <p className="alert alert-error">{error}</p>}
        <button className="btn btn-primary" type="submit" disabled={loading}>
          {loading ? 'Registrando...' : 'Registrarme'}
        </button>
      </form>
      <p className="switch">¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link></p>
    </div>
  )
}

export default RegisterPage
