import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/client'
import { getErrorMessage } from '../lib/errors'
import { formatDateTime } from '../lib/format'
import StatusBadge from '../components/StatusBadge'
import type { Trip } from '../types'

function PassengerPage() {
  const [trips, setTrips] = useState<Trip[]>([])
  const [form, setForm] = useState({ pickupAddress: '', dropoffAddress: '' })
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState('')
  const [loading, setLoading] = useState(false)

  const loadTrips = async () => {
    try {
      const res = await api.get<Trip[]>('/trips')
      setTrips(res.data)
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudieron cargar tus viajes.'))
    }
  }

  useEffect(() => {
    loadTrips()
  }, [])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setFeedback('')
    if (!form.pickupAddress || !form.dropoffAddress) {
      setError('Origen y destino son obligatorios.')
      return
    }
    setLoading(true)
    try {
      const res = await api.post<Trip>('/trips', form)
      setFeedback(`Viaje solicitado. ID: ${res.data.id}`)
      setForm({ pickupAddress: '', dropoffAddress: '' })
      await loadTrips()
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo solicitar el viaje.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h1>Pedir un viaje</h1>
      <form onSubmit={handleSubmit} className="inline-form">
        <input name="pickupAddress" value={form.pickupAddress} onChange={handleChange} placeholder="Origen (ej. Av. Javier Prado 100)" />
        <input name="dropoffAddress" value={form.dropoffAddress} onChange={handleChange} placeholder="Destino (ej. Miraflores)" />
        <button className="btn btn-primary" type="submit" disabled={loading}>
          {loading ? 'Solicitando...' : 'Solicitar'}
        </button>
      </form>

      {error && <p className="alert alert-error">{error}</p>}
      {feedback && <p className="alert alert-success">{feedback}</p>}

      <h2>Mis viajes</h2>
      {trips.length === 0 ? (
        <p className="empty">Aún no tienes viajes. Solicita el primero arriba. 🚕</p>
      ) : (
        <div className="trip-list">
          {trips.map((trip) => (
            <Link to={`/trips/${trip.id}`} key={trip.id} className="trip-card">
              <div className="trip-route">
                <strong>{trip.pickupAddress}</strong> → <strong>{trip.dropoffAddress}</strong>
              </div>
              <div className="trip-meta">
                <StatusBadge status={trip.status} />
                <span>{trip.driver ? `Conductor: ${trip.driver.firstName}` : 'Sin conductor'}</span>
                <span>{formatDateTime(trip.requestedAt)}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

export default PassengerPage
