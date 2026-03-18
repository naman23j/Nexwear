/**
 * Database Seed Script
 * Populates MongoDB with sample products and an admin user
 * Run: node utils/seed.js
 */

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const mongoose = require('mongoose');
const Product = require('../models/Product');
const User = require('../models/User');

const sampleProducts = [
  { name: 'Classic White Shirt', price: 1200, category: 'Shirts', stock: 25, description: 'Premium cotton white shirt' },
  { name: 'Slim Fit Jeans', price: 2500, category: 'Pants', stock: 18, description: 'Modern slim-fit denim jeans' },
  { name: 'Floral Summer Dress', price: 3200, category: 'Dresses', stock: 12, description: 'Light floral print summer dress' },
  { name: 'Leather Jacket', price: 8500, category: 'Jackets', stock: 4, description: 'Genuine leather biker jacket' },
  { name: 'Sports Sneakers', price: 4500, category: 'Shoes', stock: 30, description: 'Comfortable everyday sneakers' },
  { name: 'Canvas Backpack', price: 1800, category: 'Accessories', stock: 15, description: 'Durable canvas backpack' },
  { name: 'Running Shorts', price: 900, category: 'Sportswear', stock: 3, description: 'Quick-dry running shorts' },
  { name: 'Striped Polo Shirt', price: 1400, category: 'Shirts', stock: 20, description: 'Classic striped polo' },
  { name: 'Formal Trousers', price: 2200, category: 'Pants', stock: 8, description: 'Tailored formal trousers' },
  { name: 'Silk Scarf', price: 1100, category: 'Accessories', stock: 2, description: 'Pure silk printed scarf' },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/nexwear');
    console.log('✅ Connected to MongoDB');

    await Product.deleteMany({});
    await User.deleteMany({});

    await Product.insertMany(sampleProducts);
    console.log(`✅ Inserted ${sampleProducts.length} sample products`);

    await User.create({
      name: 'Admin User',
      email: 'admin@nexwear.com',
      password: 'admin123',
      role: 'admin',
    });
    console.log('✅ Admin user created: admin@nexwear.com / admin123');

    await User.create({
      name: 'Manager User',
      email: 'manager@nexwear.com',
      password: 'manager123',
      role: 'manager',
    });
    console.log('✅ Manager user created: manager@nexwear.com / manager123');

    await User.create({
      name: 'Cashier User',
      email: 'cashier@nexwear.com',
      password: 'cashier123',
      role: 'cashier',
    });
    console.log('✅ Cashier user created: cashier@nexwear.com / cashier123');

    await User.create({
      name: 'Guest Demo',
      email: 'guest@nexwear.com',
      password: 'guest123',
      role: 'cashier',
    });
    console.log('✅ Guest user created: guest@nexwear.com / guest123');

    await mongoose.disconnect();
    console.log('🌱 Seed completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error.message);
    process.exit(1);
  }
};

seed();
