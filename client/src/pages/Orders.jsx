import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import OrderDetailsModal from '../components/OrderDetailsModal';

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/orders?limit=50', {
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to fetch orders');
      }

      const data = await response.json();
      setOrders(data.orders);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = async (orderId) => {
    try {
      const response = await fetch(`/api/orders/${encodeURIComponent(orderId)}`, {
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to fetch order details');
      }

      const order = await response.json();
      setSelectedOrder(order);
      setShowModal(true);
    } catch (err) {
      alert('Error loading order details: ' + err.message);
    }
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      PAID: 'badge-success',
      PENDING: 'badge-warning',
      AUTHORIZED: 'badge-info',
      PARTIALLY_PAID: 'badge-warning',
      REFUNDED: 'badge-error',
      VOIDED: 'badge-error',
    };
    return `badge ${statusMap[status] || 'badge-info'}`;
  };

  const getFulfillmentBadge = (status) => {
    const statusMap = {
      FULFILLED: 'badge-success',
      UNFULFILLED: 'badge-warning',
      PARTIALLY_FULFILLED: 'badge-info',
      RESTOCKED: 'badge-error',
    };
    return `badge ${statusMap[status] || 'badge-info'}`;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <Layout>
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading orders...</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="page-header">
        <h2>Orders</h2>
        <p>View and manage customer orders</p>
      </div>

      {error && <div className="error">{error}</div>}

      <div className="card">
        {orders.length === 0 ? (
          <div className="empty-state">
            <h3>No orders yet</h3>
            <p>Orders will appear here when customers make purchases</p>
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Date</th>
                  <th>Customer</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Fulfillment</th>
                  <th>Items</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td style={{ fontWeight: 500 }}>{order.name}</td>
                    <td>{formatDate(order.createdAt)}</td>
                    <td>
                      {order.customer ? (
                        <div>
                          <div>{order.customer.name}</div>
                          <div style={{ fontSize: '12px', color: '#6d7175' }}>
                            {order.customer.email}
                          </div>
                        </div>
                      ) : (
                        <span style={{ color: '#6d7175' }}>No customer</span>
                      )}
                    </td>
                    <td style={{ fontWeight: 500 }}>
                      {order.currency} ${order.total}
                    </td>
                    <td>
                      <span className={getStatusBadge(order.financialStatus)}>
                        {order.financialStatus}
                      </span>
                    </td>
                    <td>
                      <span className={getFulfillmentBadge(order.fulfillmentStatus)}>
                        {order.fulfillmentStatus}
                      </span>
                    </td>
                    <td>{order.itemCount}</td>
                    <td>
                      <button
                        onClick={() => handleViewDetails(order.id)}
                        className="btn btn-secondary"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && selectedOrder && (
        <OrderDetailsModal order={selectedOrder} onClose={() => setShowModal(false)} />
      )}
    </Layout>
  );
}

export default Orders;
