const express = require('express');
const {
  getAllCustomers,
  suggestCustomers,
  getCustomer,
  createCustomer,
  updateCustomer,
  deleteCustomer,
} = require('../controllers/customerController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

// Quick autocomplete for POS — must come before /:id
router.get('/suggest', protect, suggestCustomers);

router.route('/').get(protect, getAllCustomers).post(protect, authorizeRoles('admin', 'manager'), createCustomer);

router
  .route('/:id')
  .get(protect, getCustomer)
  .put(protect, authorizeRoles('admin', 'manager'), updateCustomer)
  .delete(protect, authorizeRoles('admin', 'manager'), deleteCustomer);

module.exports = router;
