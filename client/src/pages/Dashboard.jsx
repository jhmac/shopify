import React from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';

function Dashboard({ onLogout }) {
  return (
    <Layout onLogout={onLogout}>
      <div className="page-header">
        <h2>Dashboard</h2>
        <p>Welcome to your Shopify Admin Dashboard</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
        <Link to="/products" style={{ textDecoration: 'none', color: 'inherit' }}>
          <div className="card" style={{ cursor: 'pointer', transition: 'transform 0.2s' }}>
            <h3 style={{ marginBottom: '8px', fontSize: '18px' }}>Products</h3>
            <p style={{ color: '#6d7175' }}>
              Manage your product catalog. Create, update, and delete products with inventory
              tracking.
            </p>
          </div>
        </Link>

        <Link to="/orders" style={{ textDecoration: 'none', color: 'inherit' }}>
          <div className="card" style={{ cursor: 'pointer', transition: 'transform 0.2s' }}>
            <h3 style={{ marginBottom: '8px', fontSize: '18px' }}>Orders</h3>
            <p style={{ color: '#6d7175' }}>
              View and manage customer orders. Track fulfillment and payment status.
            </p>
          </div>
        </Link>

        <Link to="/customers" style={{ textDecoration: 'none', color: 'inherit' }}>
          <div className="card" style={{ cursor: 'pointer', transition: 'transform 0.2s' }}>
            <h3 style={{ marginBottom: '8px', fontSize: '18px' }}>Customers</h3>
            <p style={{ color: '#6d7175' }}>
              Browse your customer list. Search and view customer information and order history.
            </p>
          </div>
        </Link>
      </div>

      <div className="card" style={{ marginTop: '40px' }}>
        <h3 style={{ marginBottom: '12px' }}>Quick Start Guide</h3>
        <ol style={{ paddingLeft: '20px', lineHeight: '1.8' }}>
          <li>Navigate to <strong>Products</strong> to manage your product catalog</li>
          <li>Click <strong>Add Product</strong> to create new products with pricing and inventory</li>
          <li>View <strong>Orders</strong> to see customer purchases and their status</li>
          <li>Check <strong>Customers</strong> to browse your customer database</li>
        </ol>
      </div>
    </Layout>
  );
}

export default Dashboard;
