const mongoose = require('mongoose');

/**
 * Product Schema
 * Represents a retail inventory item in the Nexwear system
 */
const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: [100, 'Product name cannot exceed 100 characters'],
    },
    price: {
      type: Number,
      required: [true, 'Product price is required'],
      min: [0, 'Price cannot be negative'],
    },
    category: {
      type: String,
      required: [true, 'Product category is required'],
      trim: true,
      enum: {
        values: ['Shirts', 'Pants', 'Dresses', 'Jackets', 'Shoes', 'Accessories', 'Sportswear', 'Other'],
        message: '{VALUE} is not a valid category',
      },
    },
    stock: {
      type: Number,
      required: [true, 'Stock quantity is required'],
      min: [0, 'Stock cannot be negative'],
      default: 0,
    },
    image: {
      type: String,
      default: null,
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
      default: '',
    },
    sku: {
      type: String,
      trim: true,
      uppercase: true,
      unique: true,
      sparse: true, // Allows multiple null values
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt automatically
  }
);

// Virtual field: isLowStock (stock <= 5)
productSchema.virtual('isLowStock').get(function () {
  return this.stock <= 5;
});

// Ensure virtuals are included when converting to JSON
productSchema.set('toJSON', { virtuals: true });
productSchema.set('toObject', { virtuals: true });

// Index for faster search queries
productSchema.index({ name: 'text', category: 'text' });

module.exports = mongoose.model('Product', productSchema);
