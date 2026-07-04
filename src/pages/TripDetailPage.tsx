import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import api from '../api/client'
import { getErrorMessage } from '../lib/errors'
import { formatDateTime } from '../lib/format'
import StatusBadge from '../components/StatusBadge'
import { useAuth } from '../auth/AuthContext'
import type { Trip } from '../types'

function TripDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuth()
  const [trip, setTrip] = useState<Trip | null>(null)
  const [error, setError] = useState('')
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [feedback, setFeedback] = useState('')

  const loadTrip = async () => {
    try {
      const res = await api.get<Trip>(`/trips/${id}`)
      setTrip(res.data)
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo cargar el viaje.'))
    }
  }

  useEffect(() => {
    loadTrip()
  }, [id])

  const handleRate = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setFeedback('')
    try {
      await api.post(`/trips/${id}/rate`, { rating, comment })
      setFeedback('¡Gracias por calificar!')
      await loadTrip()
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo enviar la calificación.'))
    }
  }

  if (error && !trip) {
    return (
      <div>
        <p className="alert alert-error">{error}</p>
        <Link to="/">Volver al inicio</Link>
      </div>
    )
  }

  if (!trip) return <p>Cargando...</p>

  const isPassenger = user?.role === 'PASSENGER'
  const canRate = isPassenger && trip.status === 'COMPLETED' && trip.passengerRating == null

  return (
    <div>
      <Link to="/" className="back-link">← Volver</Link>
      <h1>Viaje #{trip.id}</h1>

      <div className="detail-card">
        <p><strong>Ruta:</strong> {trip.pickupAddress} → {trip.dropoffAddress}</p>
        <p><strong>Estado:</strong> <StatusBadge status={trip.status} /></p>
        <p><strong>Pasajero:</strong> {trip.passenger ? `${trip.passenger.firstName} ${trip.passenger.lastName}` : '-'}</p>
        <p><strong>Conductor:</strong> {trip.driver ? `${trip.driver.firstName} ${trip.driver.lastName}` : 'Sin asignar'}</p>
        <p><strong>Solicitado:</strong> {formatDateTime(trip.requestedAt)}</p>
        <p><strong>Aceptado:</strong> {formatDateTime(trip.acceptedAt)}</p>
        <p><strong>Completado:</strong> {formatDateTime(trip.completedAt)}</p>
        {trip.passengerRating != null && (
          <p><strong>Calificación:</strong> {trip.passengerRating} ⭐ {trip.ratingComment ? `— "${trip.ratingComment}"` : ''}</p>
        )}
      </div>

      {error && <p className="alert alert-error">{error}</p>}
      {feedback && <p className="alert alert-success">{feedback}</p>}

      {canRate && (
        <form onSubmit={handleRate} className="rate-form">
          <h2>Calificar viaje</h2>
          <label>
            Estrellas
            <select value={rating} onChange={(e) => setRating(Number(e.target.value))}>
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </label>
          <label>
            Comentario (opcional)
            <input value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Muy buen viaje" />
          </label>
          <button className="btn btn-primary" type="submit">Enviar calificación</button>
        </form>
      )}
    </div>
  )
}

export default TripDetailPage
