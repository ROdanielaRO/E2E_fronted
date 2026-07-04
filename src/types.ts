export type Role = 'PASSENGER' | 'DRIVER'
export type TripStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED'

export interface User {
  id: number
  firstName: string
  lastName: string
  email: string
  role: Role
  available: boolean | null
  rating: number | null
}

export interface Trip {
  id: number
  status: TripStatus
  pickupAddress: string
  dropoffAddress: string
  requestedAt: string | null
  acceptedAt: string | null
  completedAt: string | null
  passenger: User | null
  driver: User | null
  passengerRating: number | null
  ratingComment: string | null
}
