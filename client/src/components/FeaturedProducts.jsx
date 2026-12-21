
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, ArrowUpRight } from 'lucide-react';

import { useCart } from '../context/useCart';
import products from '../data/products';
import { useWishlist } from '../context/useWishlist';
import './FeaturedProducts.css';

function FeaturedProducts() {
  const { addToCart } = useCart();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();

  return (
    <section className="featured-section">
      <div className="container">

        <div className="section-heading">
          <div>
            <span className="section-label">OUR SELECTION</span>
            <h2>Featured Products</h2>
            <p className="featured-description">
              Thoughtfully selected pieces, made to inspire.
            </p>
          </div>

          <Link to="/shop" className="view-all-link">
            View All <ArrowUpRight size={17} />
          </Link>
        </div>

        <div className="products-grid">
          {products.map((product) => (
            <div className="product-card" key={product.id}>

              <div className="product-image-wrapper">
                <Link to={`/product/${product.id}`}>
                  <img src={product.image} alt={product.name} />
                </Link>

                {product.badge && (
                  <span className={`product-badge ${product.badge.toLowerCase()}`}>
                    {product.badge}
                  </span>
                )}

                <button
                  className="wishlist-btn"
                  aria-label="Add to wishlist"
                  onClick={() => {
                    if (isInWishlist(product.id)) {
                      removeFromWishlist(product.id);
                    } else {
                      addToWishlist(product);
                    }
                  }}
                >
                  <Heart
                    size={19}
                    fill={isInWishlist(product.id) ? 'currentColor' : 'none'}
                    color={isInWishlist(product.id) ? '#B69A70' : 'currentColor'}
                  />
                </button>

                <button
                  className="quick-add-btn"
                  onClick={() => addToCart(product, 1)}
                  disabled={product.stock === 0}
                >
                  <ShoppingBag size={17} />
                  Quick Add
                </button>
              </div>

              <div className="product-info">
                <span className="product-category">
                  {product.category}
                </span>

                <Link to={`/product/${product.id}`}>
                  <h3>{product.name}</h3>
                </Link>

                <div className="product-prices">
                  <strong>
                    {product.price.toLocaleString()} EGP
                  </strong>

                  {product.oldPrice && (
                    <del>
                      {product.oldPrice.toLocaleString()} EGP
                    </del>
                  )}
                </div>
              </div>

            </div>
          ))}
        </div>

      </div>
    </section>
  );
}

export default FeaturedProducts;
