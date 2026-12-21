
import { Link } from 'react-router-dom';

import { useCart } from '../context/useCart';

import {
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
} from 'lucide-react';

import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

import './Cart.css';

function Cart() {
  const {
    cartItems,
    removeFromCart,
    updateQuantity,
    clearCart,
    cartTotal,
  } = useCart();

  const formatPrice = (price) =>
    Number(price || 0).toLocaleString('en-US');

  const handleIncrease = (item) => {
    const stock = Number(item.stock);

    if (item.quantity < stock) {
      updateQuantity(item.id, item.quantity + 1);
    }
  };

  const handleDecrease = (item) => {
    if (item.quantity > 1) {
      updateQuantity(item.id, item.quantity - 1);
    }
  };

  return (
    <>
      <Navbar />

      <main className="cart-page">
        <div className="container">

          <div className="cart-header">
            <span>YOUR SHOPPING BAG</span>
            <h1>Shopping Cart</h1>
            <p>
              Review your selected pieces before checkout.
            </p>
          </div>

          {cartItems.length === 0 ? (
            <div className="empty-cart">
              <ShoppingBag size={55} />

              <h2>Your Cart Is Empty</h2>

              <p>
                Looks like you haven't added anything yet.
              </p>

              <Link to="/shop">
                Continue Shopping
              </Link>
            </div>
          ) : (
            <div className="cart-layout">

              <div className="cart-items">
                {cartItems.map((item) => (
                  <div className="cart-item" key={item.id}>

                    <img
                      src={item.image}
                      alt={item.name}
                    />

                    <div className="cart-item-info">
                      <span>{item.category}</span>

                      <h3>{item.name}</h3>

                      <strong>
                        {formatPrice(item.price)} EGP
                      </strong>

                      <div className="cart-quantity">
                        <button
                          type="button"
                          onClick={() => handleDecrease(item)}
                          disabled={item.quantity <= 1}
                          aria-label="Decrease quantity"
                        >
                          <Minus size={15} />
                        </button>

                        <span>{item.quantity}</span>

                        <button
                          type="button"
                          onClick={() => handleIncrease(item)}
                          disabled={
                            item.quantity >= Number(item.stock)
                          }
                          aria-label="Increase quantity"
                        >
                          <Plus size={15} />
                        </button>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="remove-cart-item"
                      onClick={() => removeFromCart(item.id)}
                      aria-label={`Remove ${item.name} from cart`}
                    >
                      <Trash2 size={19} />
                    </button>

                  </div>
                ))}
              </div>

              <div className="cart-summary">
                <h2>Order Summary</h2>

                <button
                  type="button"
                  className="clear-cart-btn"
                  onClick={clearCart}
                >
                  Clear Cart
                </button>

                <div className="summary-row">
                  <span>Subtotal</span>

                  <strong>
                    {formatPrice(cartTotal)} EGP
                  </strong>
                </div>

                <div className="summary-row">
                  <span>Shipping</span>

                  <span>Calculated at checkout</span>
                </div>

                <div className="summary-total">
                  <span>Total</span>

                  <strong>
                    {formatPrice(cartTotal)} EGP
                  </strong>
                </div>

                <Link
                  to="/checkout"
                  className="checkout-btn"
                >
                  Proceed to Checkout
                </Link>

                <Link to="/shop">
                  Continue Shopping
                </Link>
              </div>

            </div>
          )}

        </div>
      </main>

      <Footer />
    </>
  );
}

export default Cart;
