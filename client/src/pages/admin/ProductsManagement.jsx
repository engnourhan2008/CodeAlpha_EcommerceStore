
import { useEffect, useState } from 'react';

import Navbar from '../../components/Navbar';
import API from '../../services/api';

import './ProductsManagement.css';

const initialForm = {
  name: '',
  category: '',
  price: '',
  old_price: '',
  description: '',
  image: '',
  stock: '',
  badge: '',
};

function ProductsManagement() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState(initialForm);

  const [saving, setSaving] = useState(false);
  const [editingProductId, setEditingProductId] = useState(null);
  const [deletingProductId, setDeletingProductId] = useState(null);

  // Fetch Products
  useEffect(() => {
    let isMounted = true;

    const fetchProducts = async () => {
      try {
        const response = await API.get('/products');

        if (isMounted) {
          const data = Array.isArray(response.data)
            ? response.data
            : response.data.products || [];

          setProducts(data);
          setError('');
        }
      } catch {
        if (isMounted) {
          setError('Failed to load products. Please try again.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchProducts();

    return () => {
      isMounted = false;
    };
  }, []);

  // Refresh Products
  const refreshProducts = async () => {
    const response = await API.get('/products');

    const data = Array.isArray(response.data)
      ? response.data
      : response.data.products || [];

    setProducts(data);
  };

  // Handle Form Changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError('');
    setSuccess('');
  };

  // Edit Product
  const handleEditProduct = (product) => {
    setFormData({
      name: product.name || '',
      category: product.category || '',
      price: product.price ?? '',
      old_price: product.old_price ?? '',
      description: product.description || '',
      image: product.image || '',
      stock: product.stock ?? 0,
      badge: product.badge || '',
    });

    setEditingProductId(product.id);
    setShowForm(true);
    setError('');
    setSuccess('');

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  // Cancel Form
  const handleCancelForm = () => {
    setShowForm(false);
    setEditingProductId(null);
    setFormData(initialForm);
    setError('');
  };

  // Add or Update Product
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (saving) return;

    setError('');
    setSuccess('');

    const name = formData.name.trim();
    const category = formData.category.trim();

    const price = Number(formData.price);
    const stock = Number(formData.stock);

    const oldPrice =
      formData.old_price === ''
        ? null
        : Number(formData.old_price);

    if (
      !name ||
      !category ||
      formData.price === '' ||
      formData.stock === '' ||
      !Number.isFinite(price) ||
      price < 0 ||
      !Number.isInteger(stock) ||
      stock < 0 ||
      (oldPrice !== null &&
        (!Number.isFinite(oldPrice) || oldPrice < 0))
    ) {
      setError('Please enter valid product information.');
      return;
    }

    const payload = {
      ...formData,
      name,
      category,
      price,
      old_price: oldPrice,
      stock,
      description: formData.description.trim(),
      image: formData.image.trim(),
      badge: formData.badge.trim(),
    };

    try {
      setSaving(true);

      if (editingProductId !== null) {
        await API.put(
          `/products/${editingProductId}`,
          payload
        );

        setSuccess('Product updated successfully!');
      } else {
        await API.post('/products', payload);

        setSuccess('Product added successfully!');
      }

      setFormData(initialForm);
      setEditingProductId(null);
      setShowForm(false);

      await refreshProducts();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Operation failed. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete Product
  const handleDeleteProduct = async (product) => {
    if (deletingProductId !== null) return;

    const confirmed = window.confirm(
      `Are you sure you want to delete "${product.name}"?`
    );

    if (!confirmed) return;

    setError('');
    setSuccess('');

    try {
      setDeletingProductId(product.id);

      await API.delete(`/products/${product.id}`);

      if (editingProductId === product.id) {
        handleCancelForm();
      }

      setSuccess('Product deleted successfully!');

      await refreshProducts();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Failed to delete product. Please try again.'
      );
    } finally {
      setDeletingProductId(null);
    }
  };

  return (
    <div className="products-management">
      <Navbar />

      <main className="admin-content">

        {/* Header */}
        <div className="admin-header">
          <div>
            <p className="admin-subtitle">
              LUXORA MANAGEMENT
            </p>

            <h1>Products Management</h1>

            <p>
              Manage your store products from one place.
            </p>
          </div>

          <button
            className="admin-add-btn"
            type="button"
            onClick={() => {
              if (showForm) {
                handleCancelForm();
              } else {
                setShowForm(true);
                setError('');
                setSuccess('');
              }
            }}
            disabled={saving}
          >
            {showForm ? 'Cancel' : '+ Add New Product'}
          </button>
        </div>

        {/* Success Message */}
        {success && (
          <div className="alert alert-success" role="alert">
            {success}
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        )}

        {/* Product Form */}
        {showForm && (
          <form
            className="admin-product-form"
            onSubmit={handleSubmit}
          >
            <h2>
              {editingProductId !== null
                ? 'Edit Product'
                : 'Add New Product'}
            </h2>

            <div className="row g-3">

              <div className="col-md-6">
                <label
                  htmlFor="product-name"
                  className="form-label"
                >
                  Product Name *
                </label>

                <input
                  id="product-name"
                  type="text"
                  name="name"
                  className="form-control"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-6">
                <label
                  htmlFor="product-category"
                  className="form-label"
                >
                  Category *
                </label>

                <input
                  id="product-category"
                  type="text"
                  name="category"
                  className="form-control"
                  value={formData.category}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-6">
                <label
                  htmlFor="product-price"
                  className="form-label"
                >
                  Price (EGP) *
                </label>

                <input
                  id="product-price"
                  type="number"
                  name="price"
                  className="form-control"
                  min="0"
                  step="0.01"
                  value={formData.price}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-6">
                <label
                  htmlFor="product-old-price"
                  className="form-label"
                >
                  Old Price (EGP)
                </label>

                <input
                  id="product-old-price"
                  type="number"
                  name="old_price"
                  className="form-control"
                  min="0"
                  step="0.01"
                  value={formData.old_price}
                  onChange={handleChange}
                />
              </div>

              <div className="col-md-6">
                <label
                  htmlFor="product-stock"
                  className="form-label"
                >
                  Stock *
                </label>

                <input
                  id="product-stock"
                  type="number"
                  name="stock"
                  className="form-control"
                  min="0"
                  step="1"
                  value={formData.stock}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-6">
                <label
                  htmlFor="product-badge"
                  className="form-label"
                >
                  Badge
                </label>

                <input
                  id="product-badge"
                  type="text"
                  name="badge"
                  className="form-control"
                  placeholder="New, Sale, Best Seller..."
                  value={formData.badge}
                  onChange={handleChange}
                />
              </div>

              <div className="col-12">
                <label
                  htmlFor="product-image"
                  className="form-label"
                >
                  Image URL
                </label>

                <input
                  id="product-image"
                  type="url"
                  name="image"
                  className="form-control"
                  value={formData.image}
                  onChange={handleChange}
                />
              </div>

              <div className="col-12">
                <label
                  htmlFor="product-description"
                  className="form-label"
                >
                  Description
                </label>

                <textarea
                  id="product-description"
                  name="description"
                  className="form-control"
                  rows="4"
                  value={formData.description}
                  onChange={handleChange}
                />
              </div>

            </div>

            <div className="mt-4 d-flex gap-2">
              <button
                type="submit"
                className="admin-add-btn"
                disabled={saving}
              >
                {saving
                  ? 'Saving...'
                  : editingProductId !== null
                    ? 'Update Product'
                    : 'Save Product'}
              </button>

              <button
                type="button"
                className="admin-delete-btn"
                onClick={handleCancelForm}
                disabled={saving}
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Products List */}
        {loading ? (
          <div className="text-center py-5">
            Loading products...
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-5">
            No products found.
          </div>
        ) : (
          <div className="products-table-wrapper">
            <table className="table products-table align-middle">

              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Badge</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {products.map((product) => (
                  <tr key={product.id}>

                    <td>
                      <div className="admin-product-info">
                        <img
                          src={
                            product.image ||
                            'https://placehold.co/60x60'
                          }
                          alt={product.name}
                        />

                        <span>{product.name}</span>
                      </div>
                    </td>

                    <td>{product.category}</td>

                    <td>
                      {Number(product.price).toFixed(2)} EGP
                    </td>

                    <td>{product.stock}</td>

                    <td>{product.badge || '—'}</td>

                    <td>
                      <button
                        className="admin-edit-btn"
                        type="button"
                        onClick={() =>
                          handleEditProduct(product)
                        }
                        disabled={saving || deletingProductId !== null}
                      >
                        Edit
                      </button>

                      <button
                        className="admin-delete-btn"
                        type="button"
                        onClick={() =>
                          handleDeleteProduct(product)
                        }
                        disabled={
                          deletingProductId !== null ||
                          saving
                        }
                      >
                        {deletingProductId === product.id
                          ? 'Deleting...'
                          : 'Delete'}
                      </button>
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}

      </main>
    </div>
  );
}

export default ProductsManagement;
