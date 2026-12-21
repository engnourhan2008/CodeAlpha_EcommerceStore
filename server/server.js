
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const db = require('./config/db');

const productsRoutes = require('./routes/products');
const ordersRoutes = require('./routes/orders');
const authRoutes = require('./routes/authRoutes');
const wishlistRoutes = require('./routes/wishlist');

const verifyToken = require('./middleware/authMiddleware');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/products', productsRoutes);
app.use('/api/orders', ordersRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/wishlist', wishlistRoutes);

// Protected Route - Get Current User
app.get('/api/auth/me', verifyToken, (req, res) => {
  db.query(
    'SELECT id, name, email, role FROM users WHERE id = ?',
    [req.user.id],
    (err, results) => {
      if (err) {
        return res.status(500).json({
          message: 'Database error',
        });
      }

      if (results.length === 0) {
        return res.status(404).json({
          message: 'User not found',
        });
      }

      res.json({
        message: 'Authenticated successfully',
        user: results[0],
      });
    }
  );
});

// API Test
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to LUXORA API!',
    status: 'Server is running successfully',
  });
});

// Database Test
app.get('/api/db-test', (req, res) => {
  db.query('SELECT 1 AS result', (err, results) => {
    if (err) {
      return res.status(500).json({
        message: 'Database query failed',
        error: err.message,
      });
    }

    res.json({
      message: 'Database connection is working!',
      result: results[0].result,
    });
  });
});

// Export Express app for Vercel
module.exports = app;

// Run locally only
if (require.main === module) {
  const PORT = process.env.PORT || 5000;

  app.listen(PORT, () => {
    console.log(`LUXORA Server is running on port ${PORT}`);
  });
}
