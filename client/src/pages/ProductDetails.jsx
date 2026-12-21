
import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';

import { useCart } from '../context/useCart';
import { useWishlist } from '../context/useWishlist';

import {
  ShoppingBag,
  Heart,
  Minus,
  Plus,
} from 'lucide-react';

import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

import { getProductById } from '../services/productService';

import './ProductDetails.css';

function ProductDetails() {
  const { id } = useParams();

  const { addToCart } = useCart();

  const {
    addToWishlist,
    removeFromWishlist,
    isInWishlist,
  } = useWishlist();

  const [result, setResult] = useState(null);

  const [quantityState, setQuantityState] = useState({
    productId: id,
    value: 1,
  });

  // Reset quantity automatically when product ID changes
  const quantity =
    quantityState.productId === id
      ? quantityState.value
      : 1;

  const updateQuantity = (value) => {
    setQuantityState({
      productId: id,
      value,
    });
  };

  // Fetch Product from Backend
  useEffect(() => {
    let isMounted = true;

    const loadProduct = async () => {
      try {
        const data = await getProductById(id);

        const formattedProduct = {
          ...data,
          price: Number(data.price),
          oldPrice:
            data.old_price == null
              ? null
              : Number(data.old_price),
          stock: Number(data.stock),
        };

        if (isMounted) {
          setResult({
            id,
            product: formattedProduct,
            error: '',
          });
        }
      } catch (err) {
        console.error('Failed to fetch product:', err);

        if (isMounted) {
          setResult({
            id,
            product: null,
            error:
              err.response?.status === 404
                ? 'Product Not Found'
                : 'Unable to load product. Please try again.',
          });
        }
      }
    };

    loadProduct();

    return () => {
      isMounted = false;
    };
  }, [id]);

  // Loading State
  const loading = !result || result.id !== id;

  if (loading) {
    return (
      <>
        <Navbar />

        <div className="product-not-found">
          <h2>Loading Product...</h2>
          <p>Please wait while we load product details.</p>
        </div>

        <Footer />
      </>
    );
  }

  const { product, error } = result;

  // Error or Product Not Found
  if (error || !product) {
    return (
      <>
        <Navbar />

        <div className="product-not-found">
          <h2>{error || 'Product Not Found'}</h2>

          <p>
            {error === 'Product Not Found'
              ? 'The product you are looking for does not exist.'
              : 'Something went wrong while loading this product.'}
          </p>
        </div>

        <Footer />
      </>
    );
  }

  const saved = isInWishlist(product.id);

  const handleWishlist = () => {
    if (saved) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product);
    }
  };

  return (
    <>
      <Navbar />

      <main className="product-details-page">
        <div className="container">
          <div className="product-details-grid">

            {/* Product Image */}
            <div className="product-details-image">
              <img
                src={product.image}
                alt={product.name}
              />
            </div>

            {/* Product Information */}
            <div className="product-details-info">
              <span className="product-details-category">
                {product.category}
              </span>

              <h1>{product.name}</h1>

              {/* Price */}
              <div className="product-details-price">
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

              {/* Description */}
              <p className="product-details-description">
                {product.description}
              </p>

              {/* Stock */}
              <div className="product-stock">
                {product.stock > 0
                  ? `${product.stock} items available`
                  : 'Out of Stock'}
              </div>

              {/* Quantity */}
              <div className="quantity-wrapper">
                <span>Quantity</span>

                <div className="quantity-control">
                  <button
                    type="button"
                    onClick={() =>
                      updateQuantity(Math.max(1, quantity - 1))
                    }
                    disabled={quantity <= 1}
                    aria-label="Decrease quantity"
                  >
                    <Minus size={16} />
                  </button>

                  <span>{quantity}</span>

                  <button
                    type="button"
                    onClick={() =>
                      updateQuantity(
                        Math.min(product.stock, quantity + 1)
                      )
                    }
                    disabled={quantity >= product.stock}
                    aria-label="Increase quantity"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>

              {/* Actions */}
              <div className="product-details-actions">
                <button
                  type="button"
                  className="details-add-cart"
                  disabled={product.stock <= 0}
                  onClick={() => addToCart(product, quantity)}
                >
                  <ShoppingBag size={18} />
                  Add to Cart
                </button>

                <button
                  type="button"
                  className="details-wishlist"
                  aria-label={
                    saved
                      ? 'Remove from wishlist'
                      : 'Add to wishlist'
                  }
                  onClick={handleWishlist}
                >
                  <Heart
                    size={20}
                    fill={saved ? 'currentColor' : 'none'}
                    color={saved ? '#B69A70' : 'currentColor'}
                  />
                </button>
              </div>

            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}

export default ProductDetails;
