import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to={token ? '/my-parcels' : '/'} className="brand">
          SwiftParcel
        </Link>

        <nav className="nav-links">
          {!token && (
            <Link to="/" className="nav-link">
              Login
            </Link>
          )}
          {token && (
            <>
              <Link to="/book" className="nav-link">
                Book Parcel
              </Link>
              <Link to="/my-parcels" className="nav-link">
                My Parcels
              </Link>
              {role === 'agent' && (
                <Link to="/agent" className="nav-link">
                  Agent Panel
                </Link>
              )}
            </>
          )}
        </nav>

        {token && (
          <div className="nav-user">
            <span>{customer?.name || customer?.email || 'User'}</span>
            {role && <span className="role-chip">{role}</span>}
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

export default NavBar;
