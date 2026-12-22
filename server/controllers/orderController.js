
const db = require('../config/db');
const crypto = require('crypto');

const {
  createPaymobIntention,
} = require('../services/paymobService');

// ==========================================
// Database Transaction Helpers
// ==========================================

function releaseAfterRollback(connection, callback) {
  connection.rollback(() => {
    connection.release();
    callback();
  });
}

function commitTransaction(connection, onSuccess, onError) {
  connection.commit((err) => {
    if (err) {
      console.error('Commit Error:', err.message);

      return releaseAfterRollback(connection, () => {
        onError();
      });
    }

    connection.release();
    onSuccess();
  });
}

// ==========================================
// Create New Order
// ==========================================

const createOrder = (req, res) => {
  const {
    fullName,
    phone,
    city,
    address,
    payment,
    items,
  } = req.body;

  const userId = req.user.id;

  if (
    !fullName ||
    !phone ||
    !city ||
    !address ||
    !payment ||
    !Array.isArray(items) ||
    items.length === 0
  ) {
    return res.status(400).json({
      message: 'All order information is required',
    });
  }

  if (!['cash', 'card'].includes(payment)) {
    return res.status(400).json({
      message: 'Invalid payment method',
    });
  }

  const productIds = items.map((item) => Number(item.id));

  const validItems = items.every(
    (item) =>
      Number.isInteger(Number(item.id)) &&
      Number(item.id) > 0 &&
      Number.isInteger(Number(item.quantity)) &&
      Number(item.quantity) > 0
  );

  if (
    !validItems ||
    new Set(productIds).size !== productIds.length
  ) {
    return res.status(400).json({
      message: 'Invalid or duplicate order items',
    });
  }

  db.getConnection((connectionError, connection) => {
    if (connectionError) {
      console.error(
        'Database Connection Error:',
        connectionError.message
      );

      return res.status(503).json({
        message: 'Database is temporarily unavailable.',
      });
    }

    connection.beginTransaction((transactionError) => {
      if (transactionError) {
        console.error(
          'Transaction Error:',
          transactionError.message
        );

        connection.release();

        return res.status(500).json({
          message: 'Failed to start transaction',
        });
      }

      let transactionActive = true;

      const rollback = (status, message) => {
        if (!transactionActive) return;

        transactionActive = false;

        releaseAfterRollback(connection, () => {
          res.status(status).json({ message });
        });
      };

      const productSql = `
        SELECT id, name, price, stock
        FROM products
        WHERE id IN (?)
        FOR UPDATE
      `;

      connection.query(
        productSql,
        [productIds],
        (err, products) => {
          if (err) {
            console.error(
              'Product Check Error:',
              err.message
            );

            return rollback(
              500,
              'Failed to check products'
            );
          }

          if (products.length !== productIds.length) {
            return rollback(
              404,
              'One or more products were not found'
            );
          }

          const productMap = new Map(
            products.map((product) => [
              Number(product.id),
              product,
            ])
          );

          for (const item of items) {
            const product = productMap.get(
              Number(item.id)
            );

            if (
              !product ||
              Number(product.stock) < Number(item.quantity)
            ) {
              return rollback(
                400,
                `Not enough stock for ${
                  product?.name || 'a product'
                }`
              );
            }
          }

          const totalAmount = items.reduce(
            (total, item) => {
              const product = productMap.get(
                Number(item.id)
              );

              return (
                total +
                Number(product.price) *
                  Number(item.quantity)
              );
            },
            0
          );

          const paymentStatus =
            payment === 'cash'
              ? 'not_required'
              : 'pending';

          const orderSql = `
            INSERT INTO orders
            (
              user_id,
              full_name,
              phone,
              city,
              address,
              total_amount,
              payment_method,
              payment_status
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
          `;

          connection.query(
            orderSql,
            [
              userId,
              fullName,
              phone,
              city,
              address,
              totalAmount,
              payment,
              paymentStatus,
            ],
            (err, result) => {
              if (err) {
                console.error(
                  'Create Order Error:',
                  err.message
                );

                return rollback(
                  500,
                  'Failed to create order'
                );
              }

              const orderId = result.insertId;

              const orderItems = items.map((item) => {
                const product = productMap.get(
                  Number(item.id)
                );

                return [
                  orderId,
                  product.id,
                  product.name,
                  Number(item.quantity),
                  product.price,
                ];
              });

              const itemsSql = `
                INSERT INTO order_items
                (
                  order_id,
                  product_id,
                  product_name,
                  quantity,
                  price
                )
                VALUES ?
              `;

              connection.query(
                itemsSql,
                [orderItems],
                (err) => {
                  if (err) {
                    console.error(
                      'Order Items Error:',
                      err.message
                    );

                    return rollback(
                      500,
                      'Failed to save order items'
                    );
                  }

                  const finishOrder = () => {
                    transactionActive = false;

                    commitTransaction(
                      connection,
                      () => {
                        if (payment === 'cash') {
                          return res.status(201).json({
                            message:
                              'Order placed successfully',
                            orderId,
                            userId,
                            totalAmount,
                            paymentStatus: 'not_required',
                          });
                        }

                        createCardPayment({
                          req,
                          res,
                          orderId,
                          userId,
                          fullName,
                          phone,
                          city,
                          address,
                          totalAmount,
                        });
                      },
                      () => {
                        res.status(500).json({
                          message:
                            'Failed to complete order',
                        });
                      }
                    );
                  };

                  if (payment === 'card') {
                    return finishOrder();
                  }

                  let index = 0;

                  const updateNextProduct = () => {
                    if (index >= items.length) {
                      return finishOrder();
                    }

                    const item = items[index];

                    const updateSql = `
                      UPDATE products
                      SET stock = stock - ?
                      WHERE id = ? AND stock >= ?
                    `;

                    connection.query(
                      updateSql,
                      [
                        Number(item.quantity),
                        Number(item.id),
                        Number(item.quantity),
                      ],
                      (err, updateResult) => {
                        if (err) {
                          console.error(
                            'Stock Update Error:',
                            err.message
                          );

                          return rollback(
                            500,
                            'Failed to update stock'
                          );
                        }

                        if (updateResult.affectedRows !== 1) {
                          return rollback(
                            400,
                            'Product stock is no longer available'
                          );
                        }

                        index++;
                        updateNextProduct();
                      }
                    );
                  };

                  updateNextProduct();
                }
              );
            }
          );
        }
      );
    });
  });
};

// ==========================================
// Create Paymob Card Payment
// ==========================================

async function createCardPayment({
  req,
  res,
  orderId,
  userId,
  fullName,
  phone,
  city,
  address,
  totalAmount,
}) {
  try {
    const [firstName, ...lastNameParts] =
      fullName.trim().split(/\s+/);

    const billingData = {
      apartment: 'NA',
      email: req.user.email || 'customer@example.com',
      floor: 'NA',
      first_name: firstName,
      last_name: lastNameParts.join(' ') || firstName,
      street: address,
      building: 'NA',
      phone_number: phone,
      shipping_method: 'PKG',
      postal_code: '00000',
      city,
      country: 'EG',
      state: city,
    };

    const { checkoutUrl, paymobOrderId } =
      await createPaymobIntention({
        amount: Math.round(totalAmount * 100),
        billingData,
        orderId,
      });

    if (!/^\d+$/.test(String(paymobOrderId))) {
      throw new Error('Invalid Paymob order ID.');
    }

    db.query(
      `UPDATE orders
       SET paymob_order_id = ?
       WHERE id = ?
       AND user_id = ?
       AND payment_status = 'pending'`,
      [String(paymobOrderId), orderId, userId],
      (updateError, updateResult) => {
        if (
          updateError ||
          updateResult.affectedRows !== 1
        ) {
          console.error(
            'Paymob Order ID Save Error:',
            updateError?.message ||
              'Order was not updated.'
          );

          return res.status(500).json({
            message:
              'Could not save payment information.',
            orderId,
          });
        }

        return res.status(201).json({
          message: 'Payment session created',
          orderId,
          userId,
          totalAmount,
          paymentStatus: 'pending',
          checkoutUrl,
        });
      }
    );
  } catch (error) {
    console.error(
      'Paymob Session Error:',
      error.message
    );

    db.query(
      `UPDATE orders
       SET payment_status = 'failed'
       WHERE id = ?
       AND user_id = ?
       AND payment_status = 'pending'`,
      [orderId, userId],
      (updateError) => {
        if (updateError) {
          console.error(
            'Failed to update payment status:',
            updateError.message
          );
        }

        return res.status(502).json({
          message:
            'Order created, but payment session could not be created.',
          orderId,
        });
      }
    );
  }
}

// ==========================================
// Get Orders for Logged-in User
// ==========================================

const getMyOrders = (req, res) => {
  const userId = req.user.id;

  const sql = `
    SELECT
      o.id AS order_id,
      o.full_name,
      o.phone,
      o.city,
      o.address,
      o.total_amount,
      o.payment_method,
      o.payment_status,
      o.order_status,
      o.created_at,
      oi.id AS item_id,
      oi.product_id,
      oi.product_name,
      oi.quantity,
      oi.price
    FROM orders o
    LEFT JOIN order_items oi ON o.id = oi.order_id
    WHERE o.user_id = ?
    ORDER BY o.created_at DESC
  `;

  db.query(sql, [userId], (err, results) => {
    if (err) {
      console.error(
        'Get My Orders Error:',
        err.message
      );

      return res.status(500).json({
        message: 'Failed to retrieve orders',
      });
    }

    const ordersMap = new Map();

    results.forEach((row) => {
      if (!ordersMap.has(row.order_id)) {
        ordersMap.set(row.order_id, {
          id: row.order_id,
          fullName: row.full_name,
          phone: row.phone,
          city: row.city,
          address: row.address,
          totalAmount: Number(row.total_amount),
          payment: row.payment_method,
          paymentStatus: row.payment_status,
          status: row.order_status,
          createdAt: row.created_at,
          items: [],
        });
      }

      if (row.item_id) {
        ordersMap.get(row.order_id).items.push({
          id: row.product_id,
          name: row.product_name,
          quantity: row.quantity,
          price: Number(row.price),
        });
      }
    });

    return res.status(200).json({
      message: 'Orders retrieved successfully',
      orders: Array.from(ordersMap.values()),
    });
  });
};

// ==========================================
// Verify Paymob Transaction HMAC
// ==========================================

function verifyPaymobHmac(obj, receivedHmac) {
  const secret = process.env.PAYMOB_HMAC_SECRET?.trim();

  if (!secret || !receivedHmac || !obj) {
    return false;
  }

  const fields = [
    obj.amount_cents,
    obj.created_at,
    obj.currency,
    obj.error_occured,
    obj.has_parent_transaction,
    obj.id,
    obj.integration_id,
    obj.is_3d_secure,
    obj.is_auth,
    obj.is_capture,
    obj.is_refunded,
    obj.is_standalone_payment,
    obj.is_voided,
    obj.order?.id,
    obj.owner,
    obj.pending,
    obj.source_data?.pan,
    obj.source_data?.sub_type,
    obj.source_data?.type,
    obj.success,
  ];

  if (
    fields.some(
      (value) => value === undefined || value === null
    )
  ) {
    return false;
  }

  const message = fields.map(String).join('');

  const calculated = crypto
    .createHmac('sha512', secret)
    .update(message)
    .digest('hex');

  const received = String(receivedHmac).trim();

  if (!/^[a-f0-9]{128}$/i.test(received)) {
    return false;
  }

  return crypto.timingSafeEqual(
    Buffer.from(calculated, 'hex'),
    Buffer.from(received, 'hex')
  );
}

// ==========================================
// Get Order Payment Status
// ==========================================

const getOrderStatus = (req, res) => {
  const userId = req.user.id;
  const orderId = Number(req.params.id);

  if (!Number.isInteger(orderId) || orderId <= 0) {
    return res.status(400).json({
      message: 'Invalid order ID.',
    });
  }

  const sql = `
    SELECT
      id,
      payment_method,
      payment_status,
      order_status,
      total_amount,
      created_at
    FROM orders
    WHERE id = ?
    AND user_id = ?
    LIMIT 1
  `;

  db.query(sql, [orderId, userId], (err, results) => {
    if (err) {
      console.error(
        'Get Order Status Error:',
        err.message
      );

      return res.status(500).json({
        message: 'Failed to retrieve order status.',
      });
    }

    if (!results.length) {
      return res.status(404).json({
        message: 'Order not found.',
      });
    }

    const order = results[0];

    return res.status(200).json({
      message: 'Order status retrieved successfully.',
      order: {
        id: order.id,
        payment: order.payment_method,
        paymentStatus: order.payment_status,
        orderStatus: order.order_status,
        totalAmount: Number(order.total_amount),
        createdAt: order.created_at,
      },
    });
  });
};

// ==========================================
// Paymob Webhook
// ==========================================

function handlePaymobWebhook(req, res) {
  const obj = req.body?.obj;

  const hmac =
    req.query?.hmac ||
    req.body?.hmac;

  if (!verifyPaymobHmac(obj, hmac)) {
    return res.status(401).json({
      message: 'Invalid Paymob signature.',
    });
  }

  const configuredIntegrationId =
    process.env.PAYMOB_INTEGRATION_ID;

  if (
    !configuredIntegrationId ||
    String(obj.integration_id) !==
      String(configuredIntegrationId)
  ) {
    return res.status(400).json({
      message: 'Invalid payment integration.',
    });
  }

  const paymobOrderId = obj.order?.id;

  if (
    paymobOrderId === undefined ||
    paymobOrderId === null ||
    !/^\d+$/.test(String(paymobOrderId))
  ) {
    return res.status(400).json({
      message: 'Invalid Paymob order ID.',
    });
  }

  if (obj.currency !== 'EGP') {
    return res.status(400).json({
      message: 'Invalid payment currency.',
    });
  }

  const transactionId = obj.id;

  if (
    transactionId === undefined ||
    transactionId === null ||
    !/^\d+$/.test(String(transactionId))
  ) {
    return res.status(400).json({
      message: 'Invalid Paymob transaction ID.',
    });
  }

  db.getConnection((connectionError, connection) => {
    if (connectionError) {
      console.error(
        'Webhook Database Connection Error:',
        connectionError.message
      );

      return res.status(503).json({
        message: 'Database is temporarily unavailable.',
      });
    }

    connection.beginTransaction((transactionError) => {
      if (transactionError) {
        console.error(
          'Webhook Transaction Error:',
          transactionError.message
        );

        connection.release();

        return res.status(500).json({
          message:
            'Could not start webhook transaction.',
        });
      }

      let transactionActive = true;

      const rollbackWebhook = (status, message) => {
        if (!transactionActive) return;

        transactionActive = false;

        releaseAfterRollback(connection, () => {
          res.status(status).json({ message });
        });
      };

      const commitWebhook = (message) => {
        if (!transactionActive) return;

        transactionActive = false;

        commitTransaction(
          connection,
          () => {
            res.status(200).json({ message });
          },
          () => {
            res.status(500).json({
              message:
                'Could not complete webhook transaction.',
            });
          }
        );
      };

      const orderSql = `
        SELECT
          id,
          total_amount,
          payment_status,
          paymob_order_id,
          paymob_transaction_id
        FROM orders
        WHERE paymob_order_id = ?
        AND payment_method = 'card'
        FOR UPDATE
      `;

      connection.query(
        orderSql,
        [String(paymobOrderId)],
        (error, results) => {
          if (error) {
            console.error(
              'Webhook Order Error:',
              error.message
            );

            return rollbackWebhook(
              500,
              'Database error.'
            );
          }

          if (!results.length) {
            return rollbackWebhook(
              404,
              'Matching order not found.'
            );
          }

          const order = results[0];

          const expectedAmount = Math.round(
            Number(order.total_amount) * 100
          );

          if (
            Number(obj.amount_cents) !== expectedAmount
          ) {
            return rollbackWebhook(
              400,
              'Payment amount does not match the order.'
            );
          }

          if (order.payment_status !== 'pending') {
            return commitWebhook(
              'Payment notification already processed.'
            );
          }

          if (obj.pending === true) {
            return commitWebhook(
              'Payment is still pending.'
            );
          }

          connection.query(
            `SELECT id
             FROM orders
             WHERE paymob_transaction_id = ?
             AND id != ?
             LIMIT 1`,
            [String(transactionId), order.id],
            (transactionError, transactionResults) => {
              if (transactionError) {
                console.error(
                  'Transaction Check Error:',
                  transactionError.message
                );

                return rollbackWebhook(
                  500,
                  'Could not verify transaction ID.'
                );
              }

              if (transactionResults.length > 0) {
                return rollbackWebhook(
                  409,
                  'This transaction is already linked to another order.'
                );
              }

              if (
                obj.success !== true ||
                obj.error_occured !== false
              ) {
                connection.query(
                  `UPDATE orders
                   SET payment_status = 'failed',
                       paymob_transaction_id = ?
                   WHERE id = ?
                   AND payment_status = 'pending'`,
                  [String(transactionId), order.id],
                  (updateError, updateResult) => {
                    if (updateError) {
                      console.error(
                        'Failed Payment Update Error:',
                        updateError.message
                      );

                      return rollbackWebhook(
                        500,
                        'Could not update payment status.'
                      );
                    }

                    if (updateResult.affectedRows !== 1) {
                      return rollbackWebhook(
                        409,
                        'Order status could not be updated.'
                      );
                    }

                    return commitWebhook(
                      'Failed payment recorded.'
                    );
                  }
                );

                return;
              }

              connection.query(
                `SELECT product_id, quantity
                 FROM order_items
                 WHERE order_id = ?`,
                [order.id],
                (itemsError, orderItems) => {
                  if (itemsError) {
                    console.error(
                      'Order Items Error:',
                      itemsError.message
                    );

                    return rollbackWebhook(
                      500,
                      'Could not retrieve order items.'
                    );
                  }

                  if (!orderItems.length) {
                    return rollbackWebhook(
                      400,
                      'Order has no items.'
                    );
                  }

                  let index = 0;

                  const updateNextProduct = () => {
                    if (index >= orderItems.length) {
                      connection.query(
                        `UPDATE orders
                         SET payment_status = 'paid',
                             order_status = 'Processing',
                             paymob_transaction_id = ?
                         WHERE id = ?
                         AND payment_status = 'pending'`,
                        [
                          String(transactionId),
                          order.id,
                        ],
                        (updateError, updateResult) => {
                          if (updateError) {
                            console.error(
                              'Order Status Update Error:',
                              updateError.message
                            );

                            return rollbackWebhook(
                              500,
                              'Could not update order status.'
                            );
                          }

                          if (
                            updateResult.affectedRows !== 1
                          ) {
                            return rollbackWebhook(
                              409,
                              'Order status could not be updated.'
                            );
                          }

                          return commitWebhook(
                            'Payment confirmed successfully.'
                          );
                        }
                      );

                      return;
                    }

                    const item = orderItems[index];

                    const stockSql = `
                      UPDATE products
                      SET stock = stock - ?
                      WHERE id = ? AND stock >= ?
                    `;

                    connection.query(
                      stockSql,
                      [
                        Number(item.quantity),
                        Number(item.product_id),
                        Number(item.quantity),
                      ],
                      (stockError, stockResult) => {
                        if (stockError) {
                          console.error(
                            'Stock Update Error:',
                            stockError.message
                          );

                          return rollbackWebhook(
                            500,
                            'Could not update product stock.'
                          );
                        }

                        if (
                          stockResult.affectedRows !== 1
                        ) {
                          return rollbackWebhook(
                            409,
                            'Insufficient stock to complete this paid order. Manual review is required.'
                          );
                        }

                        index++;
                        updateNextProduct();
                      }
                    );
                  };

                  updateNextProduct();
                }
              );
            }
          );
        }
      );
    });
  });
}

// ==========================================
// Export Controllers
// ==========================================

module.exports = {
  createOrder,
  getMyOrders,
  getOrderStatus,
  handlePaymobWebhook,
};
