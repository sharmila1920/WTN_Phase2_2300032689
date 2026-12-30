import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Sprout, ShoppingCart, Bell, LogOut, LayoutDashboard, Package } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, isFarmer, unreadCount, logout } = useAuth();
  const { totalCount } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand">
          <div className="brand-mark">
            <Sprout size={21} />
          </div>
          <span>AgriDirect</span>
        </Link>

        <nav className="nav-links">
          <NavLink to="/marketplace" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Marketplace
          </NavLink>
          <NavLink to="/farmers" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Farmers
          </NavLink>
          {user && (
            <NavLink to="/orders" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Package size={14} style={{ verticalAlign: '-2px', marginRight: 4 }} />
              Orders
            </NavLink>
          )}
          {isFarmer && (
            <NavLink to="/farmer/dashboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <LayoutDashboard size={14} style={{ verticalAlign: '-2px', marginRight: 4 }} />
              Farmer Hub
            </NavLink>
          )}
        </nav>

        <div className="nav-actions">
          <Link to="/cart" className="icon-btn" title="Shopping Cart">
            <ShoppingCart size={18} />
            {totalCount > 0 && <span className="badge-count">{totalCount}</span>}
          </Link>

          {user && (
            <Link to="/notifications" className="icon-btn" title="Notifications">
              <Bell size={18} />
              {unreadCount > 0 && <span className="badge-count">{unreadCount}</span>}
            </Link>
          )}

          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ textAlign: 'right', lineHeight: 1.2 }}>
                <div style={{ fontSize: '0.84rem', fontWeight: 700 }}>{user.fullName}</div>
                <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--green-800)' }}>{user.role}</div>
              </div>
              <button className="icon-btn" onClick={handleLogout} title="Sign out">
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: 8 }}>
              <Link to="/login" className="btn btn-outline btn-sm">Sign In</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Join Platform</Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
