import React, { useEffect } from 'react';
import { Link, NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  Home, PlusCircle, Package, CreditCard, 
  Users, Truck, Settings, LogOut, Shield, Map, Sun, Moon 
} from 'lucide-react';

import logo from '../../assets/logo.png';

function DashboardLayout() {
  const { user, logout, theme, toggleTheme } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Redirect /dashboard to the specific role page
  useEffect(() => {
    if (location.pathname === '/dashboard' || location.pathname === '/dashboard/') {
      if (user.role === 'admin') {
        navigate('/dashboard/admin', { replace: true });
      } else if (user.role === 'rider') {
        navigate('/dashboard/rider', { replace: true });
      } else {
        navigate('/dashboard/user', { replace: true });
      }
    }
  }, [location, user, navigate]);

  // Define sidebar menu items based on roles
  const menuItems = {
    user: [
      { path: '/dashboard/user', label: 'User Home', icon: <Home size={18} /> },
      { path: '/dashboard/add-parcel', label: 'Book Parcel', icon: <PlusCircle size={18} /> },
      { path: '/dashboard/my-parcels', label: 'My Parcels', icon: <Package size={18} /> },
      { path: '/dashboard/settings', label: 'Profile Settings', icon: <Settings size={18} /> }
    ],
    admin: [
      { path: '/dashboard/admin', label: 'Admin Home', icon: <Home size={18} /> },
      { path: '/dashboard/manage-users', label: 'Manage Users', icon: <Users size={18} /> },
      { path: '/dashboard/manage-riders', label: 'Manage Riders', icon: <Truck size={18} /> },
      { path: '/dashboard/manage-deliveries', label: 'All Deliveries', icon: <Package size={18} /> },
      { path: '/dashboard/settings', label: 'Settings', icon: <Settings size={18} /> }
    ],
    rider: [
      { path: '/dashboard/rider', label: 'Rider Home', icon: <Home size={18} /> },
      { path: '/dashboard/settings', label: 'Profile Settings', icon: <Settings size={18} /> }
    ]
  };

  const currentMenu = menuItems[user.role] || [];

  return (
    <div className="dashboard-container">
      {/* Sidebar Panel */}
      <aside className="sidebar">
        <Link to="/" className="sidebar-logo" style={{ textDecoration: 'none' }}>
          <img src={logo} alt="Logo" style={{ height: '32px' }} />
          <span className="gradient-text">ADAURA</span>
        </Link>

        {/* User Card */}
        <div className="sidebar-profile">
          <img 
            src={user.photoURL || 'https://i.ibb.co.com/logo.png'} 
            alt={user.name} 
            className="profile-img" 
          />
          <div className="profile-info">
            <h4 className="profile-name" title={user.name}>{user.name}</h4>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
              <span className="profile-role">{user.role}</span>
              {user.role === 'admin' && <Shield size={10} style={{ color: 'var(--primary)' }} />}
            </div>
          </div>
        </div>

        {/* Navigation list */}
        <ul className="sidebar-menu">
          {currentMenu.map((item, idx) => (
            <li key={idx}>
              <NavLink 
                to={item.path} 
                className={({ isActive }) => `menu-item-link ${isActive ? 'active' : ''}`}
                end
              >
                {item.icon}
                <span>{item.label}</span>
              </NavLink>
            </li>
          ))}
          
          <li style={{ marginTop: 'auto' }}>
            <Link to="/" className="menu-item-link">
              <Map size={18} />
              <span>Back to Site</span>
            </Link>
          </li>
          <li>
            <button onClick={toggleTheme} className="menu-item-link" style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer' }}>
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
              <span>{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>
            </button>
          </li>
          <li>
            <button onClick={logout} className="menu-item-link" style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer' }}>
              <LogOut size={18} />
              <span>Logout</span>
            </button>
          </li>
        </ul>
      </aside>

      {/* Main Panel Outlet */}
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}

export default DashboardLayout;
