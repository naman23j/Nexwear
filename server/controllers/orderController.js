const Order = require('../models/Order');
const Product = require('../models/Product');
const Customer = require('../models/Customer');

/**
 * @desc    Get all orders with optional status filter and pagination
 * @route   GET /api/orders
 * @access  Private
 */
const getAllOrders = async (req, res) => {
  const { status, page = 1, limit = 20, search } = req.query;

  const query = {};

  if (status && status !== 'All') {
    query.status = status;
  }

  if (search) {
    query.$or = [
      { orderNumber: { $regex: search, $options: 'i' } },
      { 'customer.name': { $regex: search, $options: 'i' } },
      { 'customer.email': { $regex: search, $options: 'i' } },
    ];
  }

  const pageNum = Math.max(1, parseInt(page));
  const limitNum = Math.min(100, Math.max(1, parseInt(limit)));
  const skip = (pageNum - 1) * limitNum;

  const [orders, total] = await Promise.all([
    Order.find(query).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
    Order.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    data: orders,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum),
    },
  });
};

/**
 * @desc    Get a single order by ID
 * @route   GET /api/orders/:id
 * @access  Private
 */
const getOrder = async (req, res) => {
  const order = await Order.findById(req.params.id);

  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found.' });
  }

  res.status(200).json({ success: true, data: order });
};

/**
 * @desc    Create a new order and deduct stock
 * @route   POST /api/orders
 * @access  Private
 */
const createOrder = async (req, res) => {
  const { customer, items, subtotal, tax, discount, total, paymentMethod, notes } = req.body;

  if (!customer?.name) {
    return res.status(400).json({ success: false, message: 'Customer name is required.' });
  }

  if (!items || items.length === 0) {
    return res.status(400).json({ success: false, message: 'Order must contain at least one item.' });
  }

  // Validate stock availability and build enriched items
  const enrichedItems = [];
  const stockUpdates = [];

  for (const item of items) {
    const product = await Product.findById(item.product);
    if (!product) {
      return res.status(404).json({ success: false, message: `Product not found: ${item.product}` });
    }
    if (product.stock < item.quantity) {
      return res.status(400).json({
        success: false,
        message: `Insufficient stock for "${product.name}". Available: ${product.stock}`,
      });
    }

    enrichedItems.push({
      product: product._id,
      name: product.name,
      price: product.price,
      quantity: item.quantity,
      image: product.image,
      category: product.category || 'Other',
    });

    stockUpdates.push({ id: product._id, decrement: item.quantity });
  }

  // Upsert Customer profile — match by phone first, then email, then create new
  let customerDoc = null;
  if (customer.phone?.trim()) {
    customerDoc = await Customer.findOne({ phone: customer.phone.trim() });
  }
  if (!customerDoc && customer.email?.trim()) {
    customerDoc = await Customer.findOne({ email: customer.email.trim().toLowerCase() });
  }
  if (!customerDoc) {
    customerDoc = await Customer.create({
      name: customer.name.trim(),
      email: customer.email || '',
      phone: customer.phone || '',
    });
  } else {
    // Keep name/email/phone up to date
    customerDoc.name = customer.name.trim();
    if (customer.email?.trim()) customerDoc.email = customer.email.trim().toLowerCase();
    if (customer.phone?.trim()) customerDoc.phone = customer.phone.trim();
  }

  // Create the order
  const order = await Order.create({
    customer: {
      customerId: customerDoc._id,
      name: customer.name,
      email: customer.email || '',
      phone: customer.phone || '',
    },
    items: enrichedItems,
    subtotal,
    tax: tax || 0,
    discount: discount || 0,
    total,
    paymentMethod: paymentMethod || 'Cash',
    notes: notes || '',
    processedBy: req.user?._id || null,
    status: 'Completed',
  });

  // Update customer stats after order
  customerDoc.totalOrders += 1;
  customerDoc.totalSpend += total;
  customerDoc.lastPurchaseDate = order.createdAt;
  await customerDoc.save();

  // Deduct stock for each product after successful order creation
  await Promise.all(
    stockUpdates.map(({ id, decrement }) =>
      Product.findByIdAndUpdate(id, { $inc: { stock: -decrement } })
    )
  );

  res.status(201).json({
    success: true,
    message: 'Order created successfully.',
    data: order,
  });
};

/**
 * @desc    Update order status
 * @route   PUT /api/orders/:id/status
 * @access  Private
 */
const updateOrderStatus = async (req, res) => {
  const { status } = req.body;

  const validStatuses = ['Pending', 'Completed', 'Cancelled', 'Refunded'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ success: false, message: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });
  }

  const order = await Order.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true, runValidators: true }
  );

  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found.' });
  }

  res.status(200).json({
    success: true,
    message: 'Order status updated.',
    data: order,
  });
};

/**
 * @desc    Delete an order
 * @route   DELETE /api/orders/:id
 * @access  Private/Admin
 */
const deleteOrder = async (req, res) => {
  const order = await Order.findById(req.params.id);

  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found.' });
  }

  await order.deleteOne();

  res.status(200).json({ success: true, message: 'Order deleted successfully.' });
};

module.exports = { getAllOrders, getOrder, createOrder, updateOrderStatus, deleteOrder };
