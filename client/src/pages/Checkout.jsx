
import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';

import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

import { useCart } from '../context/useCart';
import { useAuth } from '../context/useAuth';

import {
  createOrder,
  getOrderStatus,
} from '../services/productService';

import './Checkout.css';

function Checkout() {
  const { cartItems, cartTotal, clearCart } = useCart();
  const { user } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  // Keep the latest clearCart function without restarting payment checks.
  const clearCartRef = useRef(clearCart);

  useEffect(() => {
    clearCartRef.current = clearCart;
  }, [clearCart]);

  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    city: '',
    address: '',
    payment: 'cash',
  });

  const [orderMessage, setOrderMessage] = useState('');
  const [messageType, setMessageType] = useState('success');
  const [loading, setLoading] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);

  // Check Paymob payment after returning to Checkout.
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const orderId = params.get('orderId');

    if (!orderId || !user?.id) {
      return;
    }

    let cancelled = false;

    const checkPayment = async () => {
      setLoading(true);
      setOrderMessage('Verifying your payment, please wait...');
      setMessageType('success');

      try {
        // Retry while waiting for the Paymob webhook.
        for (let attempt = 0; attempt < 15; attempt++) {
          if (cancelled) return;

          try {
            const response = await getOrderStatus(orderId);

            const paymentStatus = String(
              response?.order?.paymentStatus || ''
            ).toLowerCase();

            if (paymentStatus === 'paid') {
              if (cancelled) return;

              clearCartRef.current();

              setOrderPlaced(true);
              setMessageType('success');
              setOrderMessage(
                `Payment successful! Order ID: ${orderId}. Your cart has been cleared.`
              );

              navigate('/checkout', { replace: true });
              return;
            }

            if (
              ['failed', 'cancelled', 'canceled'].includes(paymentStatus)
            ) {
              if (cancelled) return;

              setMessageType('error');
              setOrderMessage(
                'Payment was not completed. Your cart is still محفوظ. You can try again.'
              );

              return;
            }
          } catch (error) {
            console.error(
              'Payment status check attempt failed:',
              error
            );
          }

          if (attempt < 14) {
            await new Promise((resolve) =>
              setTimeout(resolve, 2000)
            );
          }
        }

        if (!cancelled) {
          setMessageType('error');
          setOrderMessage(
            'Your payment is still being confirmed. Please check My Orders before trying again. Your cart has been kept.'
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    checkPayment();

    return () => {
      cancelled = true;
    };
  }, [location.search, user?.id, navigate]);

  const formatPrice = (price) =>
    Number(price || 0).toLocaleString('en-US');

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setOrderMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading || orderPlaced) return;

    if (!user) {
      setMessageType('error');
      setOrderMessage('Please login before placing your order.');
      return;
    }

    if (cartItems.length === 0) {
      setMessageType('error');
      setOrderMessage('Your cart is empty!');
      return;
    }

    const phoneRegex = /^01[0125][0-9]{8}$/;

    if (!phoneRegex.test(formData.phone.trim())) {
      setMessageType('error');
      setOrderMessage(
        'Please enter a valid Egyptian phone number.'
      );
      return;
    }

    const orderData = {
      fullName: formData.fullName.trim(),
      phone: formData.phone.trim(),
      city: formData.city.trim(),
      address: formData.address.trim(),
      payment: formData.payment,
      items: cartItems.map((item) => ({
        id: Number(item.id),
        quantity: Number(item.quantity),
      })),
    };

    if (
      !orderData.fullName ||
      !orderData.city ||
      !orderData.address ||
      orderData.items.some(
        (item) =>
          !Number.isInteger(item.id) ||
          item.id <= 0 ||
          !Number.isInteger(item.quantity) ||
          item.quantity <= 0
      )
    ) {
      setMessageType('error');
      setOrderMessage(
        'Please check your information and cart items.'
      );
      return;
    }

    try {
      setLoading(true);
      setOrderMessage('');

      const response = await createOrder(orderData);

      // Card Payment.
      if (formData.payment === 'card') {
        if (!response.checkoutUrl || !response.orderId) {
          throw new Error(
            'Payment link or order information was not received. Please contact support before trying again.'
          );
        }

        // Keep the cart until Paymob confirms successful payment.
        window.location.assign(response.checkoutUrl);
        return;
      }

      // Cash on Delivery.
      clearCartRef.current();

      setOrderPlaced(true);
      setMessageType('success');
      setOrderMessage(
        `Your order has been placed successfully! Order ID: ${response.orderId}`
      );

      setFormData({
        fullName: '',
        phone: '',
        city: '',
        address: '',
        payment: 'cash',
      });
    } catch (error) {
      console.error('Error placing order:', error);

      setMessageType('error');

      setOrderMessage(
        error.response?.data?.message ||
          error.message ||
          'Failed to place order. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <>
        <Navbar />

        <main className="checkout-page">
          <div className="container">
            <div className="checkout-header">
              <span>ALMOST YOURS</span>
              <h1>Checkout</h1>
              <p>Please login to complete your purchase.</p>
            </div>

            <div className="order-success-message">
              You need to login before placing an order.

              <div className="mt-3">
                <Link to="/login" className="place-order-btn">
                  Login Now
                </Link>
              </div>
            </div>
          </div>
        </main>

        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />

      <main className="checkout-page">
        <div className="container">
          <div className="checkout-header">
            <span>ALMOST YOURS</span>
            <h1>Checkout</h1>
            <p>Complete your details to place your order.</p>
          </div>

          {orderMessage && (
            <div
              className={`order-success-message ${
                messageType === 'error' ? 'text-danger' : ''
              }`}
              role="alert"
            >
              {orderMessage}

              {messageType === 'success' && orderPlaced && (
                <div className="mt-3">
                  <button
                    type="button"
                    className="place-order-btn"
                    onClick={() => navigate('/my-orders')}
                  >
                    View My Orders
                  </button>
                </div>
              )}
            </div>
          )}

          {cartItems.length === 0 ? (
            <div className="empty-cart">
              <h2>Your Cart Is Empty</h2>
              <p>Add products before proceeding to checkout.</p>

              <Link to="/shop">
                Continue Shopping
              </Link>
            </div>
          ) : (
            <>
              <form
                id="checkout-form"
                className="checkout-form"
                onSubmit={handleSubmit}
              >
                <h2>Customer Information</h2>

                <div className="form-group">
                  <label htmlFor="fullName">Full Name</label>

                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    autoComplete="name"
                    placeholder="Enter your full name"
                    value={formData.fullName}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="phone">Phone Number</label>

                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel"
                    pattern="01[0125][0-9]{8}"
                    maxLength="11"
                    title="Enter a valid 11-digit Egyptian mobile number"
                    placeholder="01xxxxxxxxx"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                  />
                </div>

                <h2>Delivery Address</h2>

                <div className="form-group">
                  <label htmlFor="city">City</label>

                  <input
                    id="city"
                    name="city"
                    type="text"
                    autoComplete="address-level2"
                    placeholder="Enter your city"
                    value={formData.city}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="address">Full Address</label>

                  <textarea
                    id="address"
                    name="address"
                    autoComplete="street-address"
                    placeholder="Enter your full address"
                    rows="4"
                    value={formData.address}
                    onChange={handleChange}
                    required
                  />
                </div>

                <h2>Payment Method</h2>

                <div className="payment-option">
                  <input
                    type="radio"
                    id="cash"
                    name="payment"
                    value="cash"
                    checked={formData.payment === 'cash'}
                    onChange={handleChange}
                    disabled={loading}
                  />

                  <label htmlFor="cash">Cash on Delivery</label>
                </div>

                <div className="payment-option">
                  <input
                    type="radio"
                    id="card"
                    name="payment"
                    value="card"
                    checked={formData.payment === 'card'}
                    onChange={handleChange}
                    disabled={loading}
                  />

                  <label htmlFor="card">Credit / Debit Card</label>
                </div>

                <p className="text-muted mt-2">
                  {formData.payment === 'card'
                    ? 'You will be redirected to Paymob secure checkout.'
                    : 'Pay for your order when it arrives.'}
                </p>
              </form>

              <div className="checkout-summary">
                <h2>Order Summary</h2>

                {cartItems.map((item) => (
                  <div className="checkout-item" key={item.id}>
                    <img src={item.image} alt={item.name} />

                    <div>
                      <h4>{item.name}</h4>
                      <p>Quantity: {item.quantity}</p>

                      <strong>
                        {formatPrice(
                          Number(item.price) * item.quantity
                        )} EGP
                      </strong>
                    </div>
                  </div>
                ))}

                <div className="checkout-total">
                  <span>Total</span>

                  <strong>{formatPrice(cartTotal)} EGP</strong>
                </div>

                <button
                  type="submit"
                  form="checkout-form"
                  className="place-order-btn"
                  disabled={loading || orderPlaced}
                >
                  {loading
                    ? 'Processing...'
                    : orderPlaced
                      ? 'Order Placed'
                      : formData.payment === 'card'
                        ? 'Continue to Payment'
                        : 'Place Order'}
                </button>
              </div>
            </>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}

export default Checkout;
