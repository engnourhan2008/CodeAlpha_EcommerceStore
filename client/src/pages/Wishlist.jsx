
import { Link } from 'react-router-dom';

import {
  Heart,
  ShoppingBag,
  Trash2,
} from 'lucide-react';

import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

import { useWishlist } from '../context/useWishlist';
import { useCart } from '../context/useCart';

import './Wishlist.css';

function Wishlist() {
  const {
    wishlistItems,
    removeFromWishlist,
    loadingWishlist,
  } = useWishlist();

  const { addToCart } = useCart();

  const formatPrice = (price) =>
    Number(price || 0).toLocaleString('en-US');

  if (loadingWishlist) {
    return (
      <>
        <Navbar />

        <main className="wishlist-page">
          <div className="container text-center py-5">
            <p>Loading your wishlist...</p>
          </div>
        </main>

        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />

      <main className="wishlist-page">
        <div className="container">

          <div className="wishlist-header">
            <span>YOUR FAVORITES</span>
            <h1>My Wishlist</h1>
            <p>Your collection of pieces you love.</p>
          </div>

          {wishlistItems.length === 0 ? (
            <div className="wishlist-empty">
              <Heart size={45} />

              <h2>Your Wishlist Is Empty</h2>

              <p>
                Save your favorite products and find them here.
              </p>

              <Link
                to="/shop"
                className="wishlist-shop-btn"
              >
                Explore Collection
              </Link>
            </div>
          ) : (
            <>
              <div className="wishlist-count">
                {wishlistItems.length} Saved Products
              </div>

              <div className="wishlist-grid">
                {wishlistItems.map((product) => (
                  <div
                    className="product-card"
                    key={product.id}
                  >

                    <div className="wishlist-image">
                      <Link to={`/product/${product.id}`}>
                        <img
                          src={product.image}
                          alt={product.name}
                        />
                      </Link>
                    </div>

                    <div className="wishlist-info">
                      <span>{product.category}</span>

                      <Link to={`/product/${product.id}`}>
                        <h3>{product.name}</h3>
                      </Link>

                      <strong>
                        {formatPrice(product.price)} EGP
                      </strong>

                      <div className="wishlist-actions">
                        <button
                          type="button"
                          className="wishlist-add-cart"
                          onClick={() => addToCart(product, 1)}
                          disabled={Number(product.stock) <= 0}
                        >
                          <ShoppingBag size={17} />
                          Add to Cart
                        </button>

                        <button
                          type="button"
                          className="wishlist-remove"
                          onClick={() =>
                            removeFromWishlist(product.id)
                          }
                          aria-label={`Remove ${product.name} from wishlist`}
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>

                  </div>
                ))}
              </div>
            </>
          )}

        </div>
      </main>

      <Footer />
    </>
  );
}

export default Wishlist;
