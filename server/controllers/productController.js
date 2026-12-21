
const db = require('../config/db');

// Validate Product Data
const validateProduct = (data, isUpdate = false) => {
    const {
        name,
        category,
        price,
        old_price,
        stock,
    } = data;

    if (!isUpdate && (!name || !category || price === undefined)) {
        return 'Name, category and price are required';
    }

    if (isUpdate && (!name || !category || price === undefined)) {
        return 'Name, category and price are required';
    }

    if (typeof price !== 'number' || !Number.isFinite(price) || price < 0) {
        return 'Price must be a valid non-negative number';
    }

    if (
        old_price !== undefined &&
        old_price !== null &&
        (typeof old_price !== 'number' || !Number.isFinite(old_price) || old_price < 0)
    ) {
        return 'Old price must be a valid non-negative number';
    }

    if (
        stock !== undefined &&
        (!Number.isInteger(Number(stock)) || Number(stock) < 0)
    ) {
        return 'Stock must be a non-negative integer';
    }

    return null;
};

// Get All Products
const getAllProducts = (req, res) => {
    const sql = 'SELECT * FROM products ORDER BY id DESC';

    db.query(sql, (err, results) => {
        if (err) {
            return res.status(500).json({
                message: 'Failed to fetch products',
            });
        }

        res.status(200).json(results);
    });
};

// Get Single Product
const getProductById = (req, res) => {
    const { id } = req.params;

    if (!/^\d+$/.test(id)) {
        return res.status(400).json({ message: 'Invalid product ID' });
    }

    db.query('SELECT * FROM products WHERE id = ?', [id], (err, results) => {
        if (err) {
            return res.status(500).json({
                message: 'Failed to fetch product',
            });
        }

        if (results.length === 0) {
            return res.status(404).json({
                message: 'Product not found',
            });
        }

        res.status(200).json(results[0]);
    });
};

// Create New Product
const createProduct = (req, res) => {
    const validationError = validateProduct(req.body);

    if (validationError) {
        return res.status(400).json({ message: validationError });
    }

    const {
        name,
        category,
        price,
        old_price,
        description,
        image,
        stock,
        badge,
    } = req.body;

    const sql = `
        INSERT INTO products
        (name, category, price, old_price, description, image, stock, badge)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [
            name.trim(),
            category.trim(),
            price,
            old_price ?? null,
            description ?? null,
            image ?? null,
            stock ?? 0,
            badge ?? null,
        ],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    message: 'Failed to create product',
                });
            }

            res.status(201).json({
                message: 'Product created successfully',
                productId: result.insertId,
            });
        }
    );
};

// Update Product
const updateProduct = (req, res) => {
    const { id } = req.params;

    if (!/^\d+$/.test(id)) {
        return res.status(400).json({ message: 'Invalid product ID' });
    }

    const validationError = validateProduct(req.body, true);

    if (validationError) {
        return res.status(400).json({ message: validationError });
    }

    const {
        name,
        category,
        price,
        old_price,
        description,
        image,
        stock,
        badge,
    } = req.body;

    const sql = `
        UPDATE products
        SET name = ?,
            category = ?,
            price = ?,
            old_price = ?,
            description = ?,
            image = ?,
            stock = ?,
            badge = ?
        WHERE id = ?
    `;

    db.query(
        sql,
        [
            name.trim(),
            category.trim(),
            price,
            old_price ?? null,
            description ?? null,
            image ?? null,
            stock ?? 0,
            badge ?? null,
            id,
        ],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    message: 'Failed to update product',
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: 'Product not found',
                });
            }

            res.status(200).json({
                message: 'Product updated successfully',
            });
        }
    );
};

// Delete Product
const deleteProduct = (req, res) => {
    const { id } = req.params;

    if (!/^\d+$/.test(id)) {
        return res.status(400).json({ message: 'Invalid product ID' });
    }

    db.query('DELETE FROM products WHERE id = ?', [id], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: 'Failed to delete product',
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Product not found',
            });
        }

        res.status(200).json({
            message: 'Product deleted successfully',
        });
    });
};

module.exports = {
    getAllProducts,
    getProductById,
    createProduct,
    deleteProduct,
    updateProduct,
};
