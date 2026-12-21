const express = require('express');
const router = express.Router();

const {
  createOrder,
  getMyOrders,
  getOrderStatus,
  handlePaymobWebhook,
} = require('../controllers/orderController');

const verifyToken = require('../middleware/authMiddleware');

// Get Logged-in User Orders
router.get('/my-orders', verifyToken, getMyOrders);

// Get Specific Order Payment Status
router.get('/:id/status', verifyToken, getOrderStatus);

// Create New Order
router.post('/', verifyToken, createOrder);

// Paymob Payment Webhook
router.post('/paymob/webhook', handlePaymobWebhook);

module.exports = router;