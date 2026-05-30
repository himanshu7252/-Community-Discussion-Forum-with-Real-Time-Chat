import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NavBar = () => {
  const { user, logout, unreadCount } = useAuth();

  return (
    <header className="topbar">
      <div className="brand-block">
        <Link to="/dashboard" className="brand-link">
          <span className="brand-mark">CF</span>
          <div>
            <div className="brand-title">Community Forum</div>
            <div className="brand-subtitle">Real-time discussion hub</div>
          </div>
        </Link>
      </div>

      <nav className="nav-links">
        <NavLink to="/dashboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          Dashboard
        </NavLink>
        <NavLink to="/discussions/new" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          New Discussion
        </NavLink>
        <NavLink to="/profile" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          Profile
        </NavLink>
      </nav>

      <div className="topbar-actions">
        <div className="notification-pill">{unreadCount} new alerts</div>
        <div className="user-chip">
          <span className="avatar-circle">{user?.name?.charAt(0)?.toUpperCase() || 'U'}</span>
          <div>
            <div className="user-name">{user?.name}</div>
            <div className="user-email">{user?.email}</div>
          </div>
        </div>
        <button type="button" className="btn-secondary compact" onClick={logout}>
          Logout
        </button>
      </div>
    </header>
  );
};

export default NavBar;
