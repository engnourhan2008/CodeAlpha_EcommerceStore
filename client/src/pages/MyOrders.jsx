
import { useEffect, useState } from 'react';

import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

import API from '../services/api';

import './MyOrders.css';

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const formatPrice = (price) =>
    Number(price || 0).toLocaleString('en-US');

  const formatDate = (date) => {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return 'Date unavailable';
    }

    return parsedDate.toLocaleDateString('en-GB', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  useEffect(() => {
    let isMounted = true;

    const fetchOrders = async () => {
      try {
        const response = await API.get('/orders/my-orders');

        if (isMounted) {
          setOrders(response.data.orders || []);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
              'Unable to load your orders.'
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchOrders();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <>
      <Navbar />

      <main className="my-orders-page container py-5">

        {/* Page Header */}
        <div className="text-center mb-5">
          <h1 className="fw-bold">My Orders</h1>

          <p className="text-muted">
            Track and review your previous purchases.
          </p>
        </div>

        {/* Loading */}
        {loading && (
          <p className="text-center">
            Loading your orders...
          </p>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        )}

        {/* Empty Orders */}
        {!loading && !error && orders.length === 0 && (
          <div className="text-center py-5">
            <h4>No orders yet</h4>

            <p className="text-muted">
              Your orders will appear here after checkout.
            </p>
          </div>
        )}

        {/* Orders List */}
        {!loading && !error && orders.length > 0 && (
          <div className="orders-list">

            {orders.map((order) => (
              <div
                className="card border-0 shadow-sm mb-4"
                key={order.id}
              >
                <div className="card-body p-4">

                  {/* Order Header */}
                  <div className="d-flex justify-content-between flex-wrap gap-3 mb-3">
                    <div>
                      <h5 className="fw-bold">
                        Order #{order.id}
                      </h5>

                      <small className="text-muted">
                        {formatDate(order.createdAt)}
                      </small>
                    </div>

                    <span className="badge bg-warning text-dark align-self-start">
                      {order.status || 'Pending'}
                    </span>
                  </div>

                  <hr />

                  {/* Order Items */}
                  <div className="mb-3">
                    <h6 className="fw-bold">
                      Order Items
                    </h6>

                    {order.items?.map((item) => (
                      <div
                        key={item.id}
                        className="d-flex justify-content-between flex-wrap gap-2 py-2"
                      >
                        <span>
                          {item.name} × {item.quantity}
                        </span>

                        <span>
                          EGP{' '}
                          {formatPrice(
                            Number(item.price) *
                              Number(item.quantity)
                          )}
                        </span>
                      </div>
                    ))}
                  </div>

                  <hr />

                  {/* Order Total */}
                  <div className="d-flex justify-content-between fw-bold">
                    <span>Total Amount</span>

                    <span>
                      EGP {formatPrice(order.totalAmount)}
                    </span>
                  </div>

                  {/* Payment Method */}
                  <p className="text-muted mt-3 mb-0">
                    Payment: {order.payment || 'Cash on Delivery'}
                  </p>

                </div>
              </div>
            ))}

          </div>
        )}

      </main>

      <Footer />
    </>
  );
}

export default MyOrders;
