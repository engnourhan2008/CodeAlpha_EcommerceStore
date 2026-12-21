
import { useState, useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

import {
  Search,
  SlidersHorizontal,
  Heart,
  ShoppingBag,
  RefreshCw,
} from 'lucide-react';

import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

import { useCart } from '../context/useCart';
import { useWishlist } from '../context/useWishlist';

import { getAllProducts } from '../services/productService';

import './Shop.css';

const categories = [
  'All',
  'Fashion',
  'Beauty',
  'Accessories',
  'Home & Living',
];

function Shop() {
  const [searchParams] = useSearchParams();
  const searchInputRef = useRef(null);

  const categoryFromUrl = searchParams.get('category');

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(
    categories.includes(categoryFromUrl) ? categoryFromUrl : 'All'
  );

  const [sortOrder, setSortOrder] = useState('default');

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const { addToCart } = useCart();

  const {
    addToWishlist,
    removeFromWishlist,
    isInWishlist,
  } = useWishlist();

  // Focus Search Input
  useEffect(() => {
    if (searchParams.get('focusSearch') === 'true') {
      searchInputRef.current?.focus();
    }
  }, [searchParams]);


  // Load Products Once
  useEffect(() => {
    let isMounted = true;

    const loadProducts = async () => {
      try {
        const data = await getAllProducts();

        if (!isMounted) return;

        const formattedProducts = data.map((product) => ({
          ...product,
          price: Number(product.price) || 0,
          oldPrice:
            product.old_price === null ||
            product.old_price === undefined
              ? null
              : Number(product.old_price),
          stock: Number(product.stock) || 0,
        }));

        setProducts(formattedProducts);
      } catch (err) {
        if (!isMounted) return;

        console.error('Failed to fetch products:', err);
        setError('Unable to load products. Please try again.');
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadProducts();

    return () => {
      isMounted = false;
    };
  }, []);

  // Search, Filter and Sort
  const filteredProducts = products
    .filter((product) => {
      const searchTerm = search.trim().toLowerCase();

      const productName = String(product.name || '').toLowerCase();
      const productCategory = String(product.category || '').toLowerCase();

      const matchesSearch =
        productName.includes(searchTerm) ||
        productCategory.includes(searchTerm);

      const matchesCategory =
        category === 'All' || product.category === category;

      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      if (sortOrder === 'low-high') return a.price - b.price;
      if (sortOrder === 'high-low') return b.price - a.price;
      return a.id - b.id;
    });

  // Reset Filters
  const handleResetFilters = () => {
    setSearch('');
    setCategory('All');
    setSortOrder('default');
  };

  // Retry Loading
  const handleRetry = async () => {
    setLoading(true);
    setError('');

    try {
      const data = await getAllProducts();

      const formattedProducts = data.map((product) => ({
        ...product,
        price: Number(product.price) || 0,
        oldPrice:
          product.old_price === null ||
          product.old_price === undefined
            ? null
            : Number(product.old_price),
        stock: Number(product.stock) || 0,
      }));

      setProducts(formattedProducts);
    } catch (err) {
      console.error('Failed to fetch products:', err);
      setError('Unable to load products. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />

      <main className="shop-page">
        <section className="shop-header">
          <span>DISCOVER LUXORA</span>
          <h1>Our Collection</h1>
          <p>Explore timeless pieces, carefully selected for you.</p>
        </section>

        <section className="container shop-content">

          <div className="shop-toolbar">
            <div className="shop-search">
              <Search size={19} />

              <input
                ref={searchInputRef}
                type="text"
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                  className="clear-search-btn"
                >
                  ×
                </button>
              )}
            </div>

            <div className="shop-sort">
              <SlidersHorizontal size={18} />

              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
              >
                <option value="default">Default Order</option>
                <option value="low-high">Price: Low to High</option>
                <option value="high-low">Price: High to Low</option>
              </select>
            </div>
          </div>

          <div className="shop-categories">
            {categories.map((item) => (
              <button
                type="button"
                key={item}
                className={category === item ? 'active' : ''}
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="reset-filters-btn"
            onClick={handleResetFilters}
          >
            Reset Filters
          </button>

          <div className="shop-results">
            <p>
              {loading
                ? 'Loading products...'
                : `${filteredProducts.length} Products Found`}
            </p>
          </div>

          {loading && (
            <div className="shop-empty">
              <h3>Loading Products...</h3>
              <p>Please wait while we load our collection.</p>
            </div>
          )}

          {!loading && error && (
            <div className="shop-empty">
              <h3>Something went wrong</h3>
              <p>{error}</p>

              <button
                type="button"
                className="reset-filters-btn"
                onClick={handleRetry}
              >
                <RefreshCw size={15} />
                Try Again
              </button>
            </div>
          )}

          {!loading && !error && (
            <>
              <div className="products-grid">
                {filteredProducts.map((product) => {
                  const saved = isInWishlist(product.id);

                  return (
                    <div className="product-card" key={product.id}>
                      <div className="product-image-wrapper">
                        <Link to={`/product/${product.id}`}>
                          <img
                            src={product.image}
                            alt={product.name || 'Product'}
                            loading="lazy"
                          />
                        </Link>

                        {product.badge && (
                          <span
                            className={`product-badge ${String(
                              product.badge
                            ).toLowerCase()}`}
                          >
                            {product.badge}
                          </span>
                        )}

                        <button
                          type="button"
                          className="wishlist-btn"
                          aria-label={
                            saved
                              ? 'Remove from wishlist'
                              : 'Add to wishlist'
                          }
                          onClick={() => {
                            if (saved) {
                              removeFromWishlist(product.id);
                            } else {
                              addToWishlist(product);
                            }
                          }}
                        >
                          <Heart
                            size={19}
                            fill={saved ? 'currentColor' : 'none'}
                            color={saved ? '#B69A70' : 'currentColor'}
                          />
                        </button>

                        <button
                          type="button"
                          className="quick-add-btn"
                          onClick={() => addToCart(product, 1)}
                          disabled={product.stock <= 0}
                        >
                          <ShoppingBag size={17} />
                          {product.stock <= 0 ? 'Out of Stock' : 'Quick Add'}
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

                          {product.oldPrice !== null &&
                            product.oldPrice > 0 && (
                              <del>
                                {product.oldPrice.toLocaleString()} EGP
                              </del>
                            )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {filteredProducts.length === 0 && (
                <div className="shop-empty">
                  <h3>No products found</h3>
                  <p>Try another search or category.</p>

                  <button
                    type="button"
                    className="reset-filters-btn"
                    onClick={handleResetFilters}
                  >
                    Reset Filters
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </main>

      <Footer />
    </>
  );
}

export default Shop;
