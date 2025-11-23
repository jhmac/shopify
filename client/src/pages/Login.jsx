import React, { useState } from 'react';

function Login({ onLogin }) {
  const [shopName, setShopName] = useState('');
  const [accessToken, setAccessToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/auth/connect', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ shopName, accessToken }),
      });

      const data = await response.json();

      if (response.ok) {
        onLogin();
      } else {
        setError(data.error || 'Failed to connect to Shopify');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h1>Shopify Admin</h1>
        <p>Connect to your Shopify store</p>

        {error && <div className="error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="shopName">Shop Name</label>
            <input
              id="shopName"
              type="text"
              placeholder="your-store.myshopify.com"
              value={shopName}
              onChange={(e) => setShopName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="accessToken">Access Token</label>
            <input
              id="accessToken"
              type="password"
              placeholder="shpat_xxxxxxxxxxxxx"
              value={accessToken}
              onChange={(e) => setAccessToken(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={{ width: '100%' }}
          >
            {loading ? 'Connecting...' : 'Connect'}
          </button>
        </form>

        <div style={{ marginTop: '24px', fontSize: '13px', color: '#6d7175' }}>
          <p>
            <strong>Note:</strong> You need a Shopify Admin API access token with the following
            scopes: read_products, write_products, read_orders, read_customers.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
