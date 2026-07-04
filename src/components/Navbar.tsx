import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

function Navbar() {
  const { isAuthenticated, user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <header className="navbar">
      <div className="navbar-brand">🚕 Uber Clone</div>
      <nav className="navbar-links">
        {isAuthenticated && <NavLink to="/">Inicio</NavLink>}
        {!isAuthenticated && <NavLink to="/register">Registro</NavLink>}
        {!isAuthenticated && <NavLink to="/login">Login</NavLink>}
        {isAuthenticated && user && (
          <span className="navbar-user">
            {user.firstName} · {user.role === 'DRIVER' ? 'Conductor' : 'Pasajero'}
          </span>
        )}
        {isAuthenticated && (
          <button className="btn btn-ghost" onClick={handleLogout}>
            Cerrar sesión
          </button>
        )}
      </nav>
    </header>
  )
}

export default Navbar
