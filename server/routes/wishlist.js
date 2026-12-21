
const express = require('express');
const router = express.Router();

const {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
} = require('../controllers/wishlistController');

const verifyToken = require('../middleware/authMiddleware');

// Get User Wishlist
router.get('/', verifyToken, getWishlist);

// Add Product to Wishlist
router.post('/', verifyToken, addToWishlist);

// Remove Product from Wishlist
router.delete('/:productId', verifyToken, removeFromWishlist);

module.exports = router;
