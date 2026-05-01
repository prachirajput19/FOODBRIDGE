import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = {
  common: [
    { to: '/dashboard', icon: '⬡', label: 'Dashboard' },
    { to: '/browse', icon: '◈', label: 'Browse Food' },
    { to: '/profile', icon: '◎', label: 'Profile' },
  ],
  restaurant: [
    { to: '/post-food', icon: '＋', label: 'Post Food' },
    { to: '/incoming-claims', icon: '◷', label: 'Incoming Claims' },
  ],
  ngo: [
    { to: '/my-claims', icon: '◈', label: 'My Claims' },
  ]
};

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const roleItems = user?.role === 'restaurant' ? NAV_ITEMS.restaurant : NAV_ITEMS.ngo;
  const initials = user?.name?.slice(0, 2).toUpperCase() || 'U';

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-icon"></div>
          <div>
            <div className="logo-text">FoodBridge</div>
            <div className="logo-sub">Zero Waste</div>
          </div>
        </div>

        <nav className="nav-section">
          <div className="nav-label">Main</div>
          {NAV_ITEMS.common.map(item => (
            <NavLink key={item.to} to={item.to}
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}

          <div className="nav-label" style={{ marginTop: 8 }}>
            {user?.role === 'restaurant' ? 'Restaurant' : 'NGO'}
          </div>
          {roleItems.map(item => (
            <NavLink key={item.to} to={item.to}
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-info">
            <div className="user-avatar">{initials}</div>
            <div className="user-details">
              <div className="user-name">{user?.name}</div>
              <div className="user-role">{user?.role}</div>
            </div>
          </div>
          <button className="logout-btn" onClick={handleLogout}>
            ⇥ Sign out
          </button>
        </div>
      </aside>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
