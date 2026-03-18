const Customer = require('../models/Customer');
const Order = require('../models/Order');

/**
 * @desc    Get all customers with optional search and pagination
 * @route   GET /api/customers
 * @access  Private
 */
const getAllCustomers = async (req, res) => {
  const { search, page = 1, limit = 20 } = req.query;

  const query = {};
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { phone: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }

  const pageNum = Math.max(1, parseInt(page));
  const limitNum = Math.min(100, Math.max(1, parseInt(limit)));
  const skip = (pageNum - 1) * limitNum;

  const [customers, total] = await Promise.all([
    Customer.find(query).sort({ lastPurchaseDate: -1, createdAt: -1 }).skip(skip).limit(limitNum),
    Customer.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    data: customers,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum),
    },
  });
};

/**
 * @desc    Quick search customers for POS auto-suggest (returns up to 8 results)
 * @route   GET /api/customers/suggest?q=...
 * @access  Private
 */
const suggestCustomers = async (req, res) => {
  const { q } = req.query;
  if (!q || q.trim().length < 1) {
    return res.status(200).json({ success: true, data: [] });
  }

  const customers = await Customer.find({
    $or: [
      { name: { $regex: q, $options: 'i' } },
      { phone: { $regex: q, $options: 'i' } },
      { email: { $regex: q, $options: 'i' } },
    ],
  })
    .limit(8)
    .select('name email phone totalOrders totalSpend');

  res.status(200).json({ success: true, data: customers });
};

/**
 * @desc    Get a single customer with their order history
 * @route   GET /api/customers/:id
 * @access  Private
 */
const getCustomer = async (req, res) => {
  const customer = await Customer.findById(req.params.id);
  if (!customer) {
    return res.status(404).json({ success: false, message: 'Customer not found.' });
  }

  // Fetch last 50 orders belonging to this customer
  const orders = await Order.find({ 'customer.customerId': customer._id })
    .sort({ createdAt: -1 })
    .limit(50)
    .select('orderNumber total status paymentMethod items createdAt');

  res.status(200).json({ success: true, data: { ...customer.toObject(), orders } });
};

/**
 * @desc    Create a customer manually
 * @route   POST /api/customers
 * @access  Private
 */
const createCustomer = async (req, res) => {
  const { name, email, phone, notes } = req.body;
  if (!name?.trim()) {
    return res.status(400).json({ success: false, message: 'Customer name is required.' });
  }

  const customer = await Customer.create({ name: name.trim(), email, phone, notes });
  res.status(201).json({ success: true, data: customer });
};

/**
 * @desc    Update customer details
 * @route   PUT /api/customers/:id
 * @access  Private
 */
const updateCustomer = async (req, res) => {
  const { name, email, phone, notes } = req.body;
  const customer = await Customer.findByIdAndUpdate(
    req.params.id,
    { name, email, phone, notes },
    { new: true, runValidators: true }
  );
  if (!customer) {
    return res.status(404).json({ success: false, message: 'Customer not found.' });
  }
  res.status(200).json({ success: true, data: customer });
};

/**
 * @desc    Delete a customer
 * @route   DELETE /api/customers/:id
 * @access  Private (admin)
 */
const deleteCustomer = async (req, res) => {
  const customer = await Customer.findByIdAndDelete(req.params.id);
  if (!customer) {
    return res.status(404).json({ success: false, message: 'Customer not found.' });
  }
  res.status(200).json({ success: true, message: 'Customer deleted.' });
};

module.exports = {
  getAllCustomers,
  suggestCustomers,
  getCustomer,
  createCustomer,
  updateCustomer,
  deleteCustomer,
};
