
import { useState, useEffect } from 'react';
import { WishlistContext } from './wishlistContext';
import { useAuth } from './useAuth';
import API from '../services/api';

export function WishlistProvider({ children }) {
  const [wishlistItems, setWishlistItems] = useState([]);
  const [loadingWishlist, setLoadingWishlist] = useState(false);

  const { isAuthenticated, loading } = useAuth();

  // Get Wishlist From Database
  useEffect(() => {
    if (loading || !isAuthenticated) return;

    let isActive = true;

    const fetchWishlist = async () => {
      try {
        setLoadingWishlist(true);

        const response = await API.get('/wishlist');

        if (isActive) {
          setWishlistItems(response.data.wishlist || []);
        }
      } catch (error) {
        console.error(
          'Fetch Wishlist Error:',
          error.response?.data?.message || error.message
        );
      } finally {
        if (isActive) {
          setLoadingWishlist(false);
        }
      }
    };

    fetchWishlist();

    return () => {
      isActive = false;
    };
  }, [isAuthenticated, loading]);

  // Hide Wishlist When User Logs Out
  const visibleWishlistItems = isAuthenticated ? wishlistItems : [];

  // Add Product To Wishlist
  const addToWishlist = async (product) => {
    if (!isAuthenticated) return;

    const alreadyExists = wishlistItems.some(
      (item) => Number(item.id) === Number(product.id)
    );

    if (alreadyExists) return;

    try {
      await API.post('/wishlist', {
        productId: product.id,
      });

      setWishlistItems((currentItems) => {
        if (
          currentItems.some(
            (item) => Number(item.id) === Number(product.id)
          )
        ) {
          return currentItems;
        }

        return [...currentItems, product];
      });
    } catch (error) {
      console.error(
        'Add Wishlist Error:',
        error.response?.data?.message || error.message
      );
    }
  };

  // Remove Product From Wishlist
  const removeFromWishlist = async (productId) => {
    if (!isAuthenticated) return;

    try {
      await API.delete(`/wishlist/${productId}`);

      setWishlistItems((currentItems) =>
        currentItems.filter(
          (item) => Number(item.id) !== Number(productId)
        )
      );
    } catch (error) {
      console.error(
        'Remove Wishlist Error:',
        error.response?.data?.message || error.message
      );
    }
  };

  // Check If Product Is In Wishlist
  const isInWishlist = (productId) => {
    return visibleWishlistItems.some(
      (item) => Number(item.id) === Number(productId)
    );
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlistItems: visibleWishlistItems,
        addToWishlist,
        removeFromWishlist,
        isInWishlist,
        loadingWishlist: isAuthenticated ? loadingWishlist : false,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}
