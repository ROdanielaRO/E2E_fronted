import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/client'
import { getErrorMessage } from '../lib/errors'
import { formatDateTime } from '../lib/format'
import StatusBadge from '../components/StatusBadge'
import type { Trip } from '../types'

function DriverPage() {
  const [pending, setPending] = useState<Trip[]>([])
  const [myTrips, setMyTrips] = useState<Trip[]>([])
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState('')

  const loadAll = async () => {
    try {
      const [pendingRes, myRes] = await Promise.all([
        api.get<Trip[]>('/trips/pending'),
        api.get<Trip[]>('/trips/my'),
      ])
      setPending(pendingRes.data)
      setMyTrips(myRes.data)
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudieron cargar los viajes.'))
    }
  }

  useEffect(() => {
    loadAll()
  }, [])

  const handleAccept = async (id: number) => {
    setError('')
    setFeedback('')
    try {
      await api.patch(`/trips/${id}/accept`)
      setFeedback(`Aceptaste el viaje #${id}.`)
      await loadAll()
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo aceptar el viaje.'))
    }
  }

  const handleComplete = async (id: number) => {
    setError('')
    setFeedback('')
    try {
      await api.patch(`/trips/${id}/complete`)
      setFeedback(`Completaste el viaje #${id}.`)
      await loadAll()
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo completar el viaje.'))
    }
  }

  return (
    <div>
      <h1>Panel del conductor</h1>

      {error && <p className="alert alert-error">{error}</p>}
      {feedback && <p className="alert alert-success">{feedback}</p>}

      <h2>Viajes pendientes</h2>
      {pending.length === 0 ? (
        <p className="empty">No hay viajes pendientes por ahora. 🚗</p>
      ) : (
        <div className="trip-list">
          {pending.map((trip) => (
            <div key={trip.id} className="trip-card">
              <div className="trip-route">
                <strong>{trip.pickupAddress}</strong> → <strong>{trip.dropoffAddress}</strong>
              </div>
              <div className="trip-meta">
                <StatusBadge status={trip.status} />
                <span>{trip.passenger ? `Pasajero: ${trip.passenger.firstName}` : ''}</span>
                <span>{formatDateTime(trip.requestedAt)}</span>
                <button className="btn btn-small" onClick={() => handleAccept(trip.id)}>Aceptar</button>
              </div>
            </div>
          ))}
        </div>
      )}

      <h2>Mis viajes</h2>
      {myTrips.length === 0 ? (
        <p className="empty">Todavía no tienes viajes aceptados.</p>
      ) : (
        <div className="trip-list">
          {myTrips.map((trip) => (
            <div key={trip.id} className="trip-card">
              <div className="trip-route">
                <Link to={`/trips/${trip.id}`}>
                  <strong>{trip.pickupAddress}</strong> → <strong>{trip.dropoffAddress}</strong>
                </Link>
              </div>
              <div className="trip-meta">
                <StatusBadge status={trip.status} />
                <span>{trip.passenger ? `Pasajero: ${trip.passenger.firstName}` : ''}</span>
                {trip.status === 'IN_PROGRESS' && (
                  <button className="btn btn-small" onClick={() => handleComplete(trip.id)}>Completar</button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default DriverPage
