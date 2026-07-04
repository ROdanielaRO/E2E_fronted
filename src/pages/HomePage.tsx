import { useAuth } from '../auth/AuthContext'
import PassengerPage from './PassengerPage'
import DriverPage from './DriverPage'

function HomePage() {
  const { user, loadingUser } = useAuth()

  if (loadingUser || !user) {
    return <p>Cargando tu perfil...</p>
  }

  return user.role === 'DRIVER' ? <DriverPage /> : <PassengerPage />
}

export default HomePage
