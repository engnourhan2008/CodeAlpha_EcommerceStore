
import { useEffect, useState } from 'react';

import Navbar from '../../components/Navbar';
import API from '../../services/api';

import './AdminDashboard.css';

function AdminDashboard() {
  const [totalProducts, setTotalProducts] = useState('--');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await API.get('/products');

        if (isMounted) {
          const products = Array.isArray(response.data)
            ? response.data
            : response.data.products || [];

          setTotalProducts(products.length);
        }
      } catch {
        if (isMounted) {
          setError('Unable to load dashboard statistics.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchDashboardData();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="admin-dashboard">
      <Navbar />

      <main className="admin-content">

        {/* Dashboard Header */}
        <div className="admin-header">
          <div>
            <p className="admin-subtitle">
              LUXORA MANAGEMENT
            </p>

            <h1>Admin Dashboard</h1>

            <p>
              Welcome to your store management panel.
            </p>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="alert alert-danger">
            {error}
          </div>
        )}

        {/* Statistics */}
        <section className="admin-stats">

          <div className="admin-stat-card">
            <span>Total Products</span>
            <h2>
              {loading ? '...' : totalProducts}
            </h2>
          </div>

          <div className="admin-stat-card">
            <span>Total Orders</span>
            <h2>--</h2>
          </div>

          <div className="admin-stat-card">
            <span>Total Users</span>
            <h2>--</h2>
          </div>

          <div className="admin-stat-card">
            <span>Total Revenue</span>
            <h2>--</h2>
          </div>

        </section>

        {/* Welcome Card */}
        <section className="admin-welcome-card">
          <h2>Welcome to LUXORA</h2>

          <p>
            Manage your products, orders, customers and store
            performance from one place.
          </p>
        </section>

      </main>
    </div>
  );
}

export default AdminDashboard;
