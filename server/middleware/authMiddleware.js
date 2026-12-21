
const jwt = require('jsonwebtoken');
const db = require('../config/db');

// Verify User Token
const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      message: 'Access denied. No token provided.',
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = decoded;

    next();
  } catch (error) {
    return res.status(401).json({
      message: 'Invalid or expired token',
    });
  }
};

// Verify Admin Role
const requireAdmin = (req, res, next) => {
  db.query(
    'SELECT role FROM users WHERE id = ?',
    [req.user.id],
    (err, results) => {
      if (err) {
        return res.status(500).json({
          message: 'Database error',
        });
      }

      if (results.length === 0 || results[0].role !== 'admin') {
        return res.status(403).json({
          message: 'Access denied. Admin only.',
        });
      }

      next();
    }
  );
};

module.exports = verifyToken;
module.exports.requireAdmin = requireAdmin;
