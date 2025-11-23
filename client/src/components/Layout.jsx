import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

function Layout({ children, onLogout }) {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      });
      if (onLogout) onLogout();
      navigate('/');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const isActive = (path) => {
    return location.pathname === path ? 'active' : '';
  };

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <h1>Shopify Admin</h1>
        <nav>
          <Link to="/dashboard" className={isActive('/dashboard')}>
            Dashboard
          </Link>
          <Link to="/products" className={isActive('/products')}>
            Products
          </Link>
          <Link to="/orders" className={isActive('/orders')}>
            Orders
          </Link>
          <Link to="/customers" className={isActive('/customers')}>
            Customers
          </Link>
        </nav>
        <div style={{ marginTop: 'auto', paddingTop: '20px', borderTop: '1px solid #454545' }}>
          <button
            onClick={handleLogout}
            className="btn btn-secondary"
            style={{ width: '100%' }}
          >
            Logout
          </button>
        </div>
      </aside>
      <main className="main-content">{children}</main>
    </div>
  );
}

export default Layout;
