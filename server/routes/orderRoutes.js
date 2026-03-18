const express = require('express');
const {
  getAllOrders,
  getOrder,
  createOrder,
  updateOrderStatus,
  deleteOrder,
} = require('../controllers/orderController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

router
  .route('/')
  .get(protect, getAllOrders)
  .post(protect, createOrder);

router
  .route('/:id')
  .get(protect, getOrder)
  .delete(protect, authorizeRoles('admin', 'manager'), deleteOrder);

router.put('/:id/status', protect, authorizeRoles('admin', 'manager'), updateOrderStatus);

module.exports = router;
