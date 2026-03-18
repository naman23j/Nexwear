const Product = require('../models/Product');
const fs = require('fs');
const path = require('path');

/**
 * @desc    Get all products with optional search, category filter, and pagination
 * @route   GET /api/products
 * @access  Private
 */
const getAllProducts = async (req, res) => {
  const { search, category, page = 1, limit = 20, lowStock } = req.query;

  const query = {};

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { category: { $regex: search, $options: 'i' } },
      { sku: { $regex: search, $options: 'i' } },
    ];
  }

  if (category) {
    query.category = category;
  }

  if (lowStock === 'true') {
    query.stock = { $lte: 5 };
  }

  const pageNum = Math.max(1, parseInt(page));
  const limitNum = Math.min(100, Math.max(1, parseInt(limit)));
  const skip = (pageNum - 1) * limitNum;

  const [products, total] = await Promise.all([
    Product.find(query).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
    Product.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    data: products,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum),
    },
  });
};

/**
 * @desc    Get a single product by ID
 * @route   GET /api/products/:id
 * @access  Private
 */
const getProduct = async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found.' });
  }

  res.status(200).json({ success: true, data: product });
};

/**
 * @desc    Create a new product (with optional image upload)
 * @route   POST /api/products
 * @access  Private/Admin
 */
const createProduct = async (req, res) => {
  const { name, price, category, stock, description, sku } = req.body;

  if (!name || !price || !category) {
    // Clean up uploaded file if validation fails
    if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
    return res.status(400).json({ success: false, message: 'Name, price, and category are required.' });
  }

  const productData = {
    name,
    price: parseFloat(price),
    category,
    stock: parseInt(stock) || 0,
    description,
    sku: sku || undefined,
  };

  if (req.file) {
    productData.image = `/uploads/${req.file.filename}`;
  }

  const product = await Product.create(productData);

  res.status(201).json({
    success: true,
    message: 'Product created successfully.',
    data: product,
  });
};

/**
 * @desc    Update a product by ID
 * @route   PUT /api/products/:id
 * @access  Private/Admin
 */
const updateProduct = async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
    return res.status(404).json({ success: false, message: 'Product not found.' });
  }

  const { name, price, category, stock, description, sku } = req.body;

  // If a new image is uploaded, delete the old one
  if (req.file) {
    if (product.image) {
      const normalizedImagePath = product.image.replace(/^[/\\]+/, '');
      const oldImagePath = path.join(__dirname, '..', normalizedImagePath);
      if (fs.existsSync(oldImagePath)) {
        fs.unlinkSync(oldImagePath);
      }
    }
    product.image = `/uploads/${req.file.filename}`;
  }

  if (name !== undefined) product.name = name;
  if (price !== undefined) product.price = parseFloat(price);
  if (category !== undefined) product.category = category;
  if (stock !== undefined) product.stock = parseInt(stock);
  if (description !== undefined) product.description = description;
  if (sku !== undefined) product.sku = sku;

  const updated = await product.save();

  res.status(200).json({
    success: true,
    message: 'Product updated successfully.',
    data: updated,
  });
};

/**
 * @desc    Delete a product by ID
 * @route   DELETE /api/products/:id
 * @access  Private/Admin
 */
const deleteProduct = async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found.' });
  }

  // Remove associated image file
  if (product.image) {
    const normalizedImagePath = product.image.replace(/^[/\\]+/, '');
    const imagePath = path.join(__dirname, '..', normalizedImagePath);
    if (fs.existsSync(imagePath)) {
      fs.unlinkSync(imagePath);
    }
  }

  await product.deleteOne();

  res.status(200).json({ success: true, message: 'Product deleted successfully.' });
};

module.exports = { getAllProducts, getProduct, createProduct, updateProduct, deleteProduct };
