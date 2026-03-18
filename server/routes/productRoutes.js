const express = require('express');
const {
  getAllProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

router
  .route('/')
  .get(protect, getAllProducts)
  .post(protect, authorizeRoles('admin', 'manager'), upload.single('image'), createProduct);

router
  .route('/:id')
  .get(protect, getProduct)
  .put(protect, authorizeRoles('admin', 'manager'), upload.single('image'), updateProduct)
  .delete(protect, authorizeRoles('admin', 'manager'), deleteProduct);

module.exports = router;
