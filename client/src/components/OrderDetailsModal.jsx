import React from 'react';

function OrderDetailsModal({ order, onClose }) {
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Order {order.name}</h3>
          <button className="modal-close" onClick={onClose}>
            &times;
          </button>
        </div>

        <div style={{ marginBottom: '24px' }}>
          <p style={{ color: '#6d7175', marginBottom: '4px' }}>Order Date</p>
          <p style={{ fontWeight: 500 }}>{formatDate(order.createdAt)}</p>
        </div>

        {order.customer && (
          <div style={{ marginBottom: '24px' }}>
            <h4 style={{ marginBottom: '12px' }}>Customer Information</h4>
            <p><strong>Name:</strong> {order.customer.name}</p>
            <p><strong>Email:</strong> {order.customer.email}</p>
          </div>
        )}

        {order.shippingAddress && (
          <div style={{ marginBottom: '24px' }}>
            <h4 style={{ marginBottom: '12px' }}>Shipping Address</h4>
            <p>{order.shippingAddress.address1}</p>
            <p>
              {order.shippingAddress.city}, {order.shippingAddress.province}{' '}
              {order.shippingAddress.zip}
            </p>
            <p>{order.shippingAddress.country}</p>
          </div>
        )}

        <div style={{ marginBottom: '24px' }}>
          <h4 style={{ marginBottom: '12px' }}>Order Status</h4>
          <p><strong>Payment:</strong> {order.financialStatus}</p>
          <p><strong>Fulfillment:</strong> {order.fulfillmentStatus}</p>
        </div>

        <div>
          <h4 style={{ marginBottom: '12px' }}>Order Items</h4>
          <table style={{ width: '100%' }}>
            <thead>
              <tr>
                <th style={{ textAlign: 'left' }}>Product</th>
                <th style={{ textAlign: 'center' }}>Quantity</th>
                <th style={{ textAlign: 'right' }}>Price</th>
                <th style={{ textAlign: 'right' }}>Total</th>
              </tr>
            </thead>
            <tbody>
              {order.lineItems.map((item) => (
                <tr key={item.id}>
                  <td>{item.title}</td>
                  <td style={{ textAlign: 'center' }}>{item.quantity}</td>
                  <td style={{ textAlign: 'right' }}>${item.price}</td>
                  <td style={{ textAlign: 'right' }}>
                    ${(parseFloat(item.price) * item.quantity).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr style={{ borderTop: '2px solid #e1e3e5' }}>
                <td colSpan="3" style={{ textAlign: 'right', paddingTop: '12px' }}>
                  <strong>Total:</strong>
                </td>
                <td style={{ textAlign: 'right', paddingTop: '12px' }}>
                  <strong>
                    {order.currency} ${order.total}
                  </strong>
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        <div style={{ marginTop: '24px', textAlign: 'right' }}>
          <button onClick={onClose} className="btn btn-secondary">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default OrderDetailsModal;
