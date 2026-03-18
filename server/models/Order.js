const mongoose = require('mongoose');

/**
 * Order Item Sub-Schema
 * Represents a single line item within an order
 */
const orderItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    quantity: {
      type: Number,
      required: true,
      min: [1, 'Quantity must be at least 1'],
    },
    image: {
      type: String,
      default: null,
    },
    category: {
      type: String,
      default: 'Other',
    },
  },
  { _id: false }
);

/**
 * Order Schema
 * Represents a customer purchase transaction
 */
const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      unique: true,
    },
    customer: {
      customerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Customer',
        default: null,
      },
      name: {
        type: String,
        required: [true, 'Customer name is required'],
        trim: true,
      },
      email: {
        type: String,
        trim: true,
        lowercase: true,
        match: [/^$|^\S+@\S+\.\S+$/, 'Please provide a valid email'],
        default: '',
      },
      phone: {
        type: String,
        trim: true,
        default: '',
      },
    },
    items: {
      type: [orderItemSchema],
      validate: {
        validator: (items) => items.length > 0,
        message: 'Order must contain at least one item',
      },
    },
    subtotal: {
      type: Number,
      required: true,
      min: 0,
    },
    tax: {
      type: Number,
      default: 0,
      min: 0,
    },
    discount: {
      type: Number,
      default: 0,
      min: 0,
    },
    total: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: {
        values: ['Pending', 'Completed', 'Cancelled', 'Refunded'],
        message: '{VALUE} is not a valid order status',
      },
      default: 'Pending',
    },
    paymentMethod: {
      type: String,
      enum: ['Cash', 'Card', 'Online', 'Other'],
      default: 'Cash',
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
    processedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Auto-generate order number before saving
orderSchema.pre('save', async function (next) {
  if (!this.orderNumber) {
    const count = await mongoose.model('Order').countDocuments();
    this.orderNumber = `NXW-${String(count + 1).padStart(5, '0')}`;
  }
  next();
});

// Index for faster status filtering and date sorting
orderSchema.index({ status: 1, createdAt: -1 });
orderSchema.index({ 'customer.name': 'text', 'customer.email': 'text' });

module.exports = mongoose.model('Order', orderSchema);
