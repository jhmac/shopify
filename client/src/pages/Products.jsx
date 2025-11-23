import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import ProductModal from '../components/ProductModal';

function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/products?limit=50', {
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to fetch products');
      }

      const data = await response.json();
      setProducts(data.products);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setSelectedProduct(null);
    setShowModal(true);
  };

  const handleEdit = (product) => {
    setSelectedProduct(product);
    setShowModal(true);
  };

  const handleDelete = async (productId) => {
    if (!confirm('Are you sure you want to delete this product?')) {
      return;
    }

    try {
      const response = await fetch(`/api/products/${encodeURIComponent(productId)}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to delete product');
      }

      fetchProducts();
    } catch (err) {
      alert('Error deleting product: ' + err.message);
    }
  };

  const handleSave = async () => {
    setShowModal(false);
    fetchProducts();
  };

  const getStatusBadge = (status) => {
    const classes = {
      ACTIVE: 'badge-success',
      DRAFT: 'badge-warning',
      ARCHIVED: 'badge-error',
    };
    return `badge ${classes[status] || 'badge-info'}`;
  };

  if (loading) {
    return (
      <Layout>
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading products...</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2>Products</h2>
            <p>Manage your product catalog</p>
          </div>
          <button onClick={handleCreate} className="btn btn-primary">
            Add Product
          </button>
        </div>
      </div>

      {error && <div className="error">{error}</div>}

      <div className="card">
        {products.length === 0 ? (
          <div className="empty-state">
            <h3>No products yet</h3>
            <p>Get started by adding your first product</p>
            <button onClick={handleCreate} className="btn btn-primary" style={{ marginTop: '16px' }}>
              Add Product
            </button>
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Status</th>
                  <th>Price</th>
                  <th>Inventory</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        {product.image && (
                          <img
                            src={product.image}
                            alt={product.title}
                            style={{
                              width: '40px',
                              height: '40px',
                              objectFit: 'cover',
                              borderRadius: '4px',
                            }}
                          />
                        )}
                        <div>
                          <div style={{ fontWeight: 500 }}>{product.title}</div>
                          {product.sku && (
                            <div style={{ fontSize: '12px', color: '#6d7175' }}>SKU: {product.sku}</div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={getStatusBadge(product.status)}>
                        {product.status}
                      </span>
                    </td>
                    <td>${product.price}</td>
                    <td>{product.inventory} in stock</td>
                    <td>
                      <div className="action-buttons">
                        <button
                          onClick={() => handleEdit(product)}
                          className="btn btn-secondary"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(product.id)}
                          className="btn btn-danger"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <ProductModal
          product={selectedProduct}
          onClose={() => setShowModal(false)}
          onSave={handleSave}
        />
      )}
    </Layout>
  );
}

export default Products;
