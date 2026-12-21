
const express = require('express');
const router = express.Router();

const {
  getAllProducts,
  getProductById,
  createProduct,
  deleteProduct,
  updateProduct,
} = require('../controllers/productController');

const verifyToken = require('../middleware/authMiddleware');
const requireAdmin = verifyToken.requireAdmin;

// Public Routes
router.get('/', getAllProducts);
router.get('/:id', getProductById);

// Admin Only Routes
router.post('/', (req, res, next) => {
  console.log('POST ROUTE REACHED');
  next();
}, verifyToken, requireAdmin, createProduct); router.put('/:id', verifyToken, requireAdmin, updateProduct);
router.delete('/:id', verifyToken, requireAdmin, deleteProduct);

module.exports = router;
