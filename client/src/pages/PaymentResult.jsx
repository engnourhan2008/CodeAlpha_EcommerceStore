
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

import { useCart } from '../context/useCart';
import { getOrderStatus } from '../services/productService';

import './PaymentResult.css';

function PaymentResult() {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('orderId');

  const { clearCart } = useCart();

  const [status, setStatus] = useState('checking');
  const [message, setMessage] = useState(
    'We are verifying your payment. Please wait...'
  );
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let active = true;
    let timer;
    let attempts = 0;

    const checkPayment = async () => {
      if (!orderId || !/^\d+$/.test(orderId)) {
        if (active) {
          setStatus('error');
          setMessage('Invalid order information.');
        }
        return;
      }

      try {
        const response = await getOrderStatus(orderId);
        const paymentStatus = response?.order?.paymentStatus;

        if (!active) return;

        if (paymentStatus === 'paid') {
          clearCart();
          setStatus('success');
          setMessage('Your payment was successful. Thank you for shopping with LUXORA!');
          return;
        }

        if (paymentStatus === 'failed') {
          setStatus('failed');
          setMessage('Your payment was not completed. Your cart is still saved.');
          return;
        }

        if (paymentStatus === 'pending') {
          attempts += 1;

          if (attempts < 12) {
            setStatus('checking');
            setMessage('Your payment is being processed. Please wait...');
            timer = setTimeout(checkPayment, 2500);
          } else {
            setStatus('pending');
            setMessage(
              'Your payment is still being processed. You can check again shortly.'
            );
          }

          return;
        }

        setStatus('error');
        setMessage('We could not determine your payment status.');
      } catch (error) {
        if (!active) return;

        setStatus('error');
        setMessage(
          error.response?.data?.message ||
          'Unable to verify your payment. Please try again.'
        );
      }
    };

    checkPayment();

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [orderId, clearCart, retryKey]);

  const handleRetry = () => {
    setStatus('checking');
    setMessage('Checking your payment again...');
    setRetryKey((previous) => previous + 1);
  };

  return (
    <>
      <Navbar />

      <main className="payment-result">
        <div className="payment-result-card">

          {status === 'checking' && (
            <div className="payment-icon checking-icon">
              <span className="payment-spinner"></span>
            </div>
          )}

          {status === 'success' && (
            <div className="payment-icon success-icon">✓</div>
          )}

          {status === 'failed' && (
            <div className="payment-icon failed-icon">!</div>
          )}

          {(status === 'pending' || status === 'error') && (
            <div className="payment-icon pending-icon">!</div>
          )}

          <h1>
            {status === 'checking' && 'Verifying Payment'}
            {status === 'success' && 'Payment Successful'}
            {status === 'failed' && 'Payment Failed'}
            {status === 'pending' && 'Payment Pending'}
            {status === 'error' && 'Something Went Wrong'}
          </h1>

          <p>{message}</p>

          {orderId && (
            <div className="payment-order-id">
              Order ID: <strong>{orderId}</strong>
            </div>
          )}

          {status === 'success' && (
            <Link to="/my-orders" className="payment-result-button">
              View My Orders
            </Link>
          )}

          {(status === 'failed' || status === 'error') && (
            <div className="payment-actions">
              <button onClick={handleRetry} className="payment-retry-button">
                Check Payment Again
              </button>

              <Link to="/cart" className="payment-result-button secondary">
                Return to Cart
              </Link>
            </div>
          )}

          {status === 'pending' && (
            <div className="payment-actions">
              <button onClick={handleRetry} className="payment-retry-button">
                Check Again
              </button>

              <Link to="/my-orders" className="payment-result-button secondary">
                View My Orders
              </Link>
            </div>
          )}

        </div>
      </main>

      <Footer />
    </>
  );
}

export default PaymentResult;
