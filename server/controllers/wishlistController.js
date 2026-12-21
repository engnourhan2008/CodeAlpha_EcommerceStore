
const db = require('../config/db');

// Get Logged-in User Wishlist
const getWishlist = (req, res) => {
  const userId = req.user.id;

  const sql = `
    SELECT
      p.*,
      w.created_at AS added_at
    FROM wishlist w
    INNER JOIN products p ON w.product_id = p.id
    WHERE w.user_id = ?
    ORDER BY w.created_at DESC
  `;

  db.query(sql, [userId], (err, results) => {
    if (err) {
      console.error('Get Wishlist Error:', err.message);

      return res.status(500).json({
        message: 'Failed to retrieve wishlist',
      });
    }

    return res.status(200).json({
      message: 'Wishlist retrieved successfully',
      wishlist: results,
    });
  });
};


// Add Product to Wishlist
const addToWishlist = (req, res) => {
  const userId = req.user.id;
  const productId = Number(req.body.productId);

  if (!Number.isInteger(productId) || productId <= 0) {
    return res.status(400).json({
      message: 'Valid product ID is required',
    });
  }

  const checkSql = 'SELECT id FROM products WHERE id = ?';

  db.query(checkSql, [productId], (err, products) => {
    if (err) {
      console.error('Check Wishlist Product Error:', err.message);

      return res.status(500).json({
        message: 'Failed to check product',
      });
    }

    if (products.length === 0) {
      return res.status(404).json({
        message: 'Product not found',
      });
    }

    const insertSql = `
      INSERT IGNORE INTO wishlist (user_id, product_id)
      VALUES (?, ?)
    `;

    db.query(insertSql, [userId, productId], (err, result) => {
      if (err) {
        console.error('Add Wishlist Error:', err.message);

        return res.status(500).json({
          message: 'Failed to add product to wishlist',
        });
      }

      return res.status(200).json({
        message: result.affectedRows
          ? 'Product added to wishlist'
          : 'Product already in wishlist',
      });
    });
  });
};


// Remove Product from Wishlist
const removeFromWishlist = (req, res) => {
  const userId = req.user.id;
  const productId = Number(req.params.productId);

  if (!Number.isInteger(productId) || productId <= 0) {
    return res.status(400).json({
      message: 'Invalid product ID',
    });
  }

  const sql = `
    DELETE FROM wishlist
    WHERE user_id = ? AND product_id = ?
  `;

  db.query(sql, [userId, productId], (err, result) => {
    if (err) {
      console.error('Remove Wishlist Error:', err.message);

      return res.status(500).json({
        message: 'Failed to remove product from wishlist',
      });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: 'Product not found in wishlist',
      });
    }

    return res.status(200).json({
      message: 'Product removed from wishlist',
    });
  });
};

module.exports = {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
};
