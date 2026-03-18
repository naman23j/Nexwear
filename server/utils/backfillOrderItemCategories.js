const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const mongoose = require('mongoose');

const Order = require('../models/Order');
const Product = require('../models/Product');

const KEYWORD_CATEGORY_MAP = [
  { keyword: 'shirt', category: 'Shirts' },
  { keyword: 'polo', category: 'Shirts' },
  { keyword: 'trouser', category: 'Pants' },
  { keyword: 'pant', category: 'Pants' },
  { keyword: 'jeans', category: 'Pants' },
  { keyword: 'dress', category: 'Dresses' },
  { keyword: 'jacket', category: 'Jackets' },
  { keyword: 'shoe', category: 'Shoes' },
  { keyword: 'sneaker', category: 'Shoes' },
  { keyword: 'scarf', category: 'Accessories' },
  { keyword: 'backpack', category: 'Accessories' },
  { keyword: 'short', category: 'Sportswear' },
  { keyword: 'sport', category: 'Sportswear' },
];

const normalize = (value) => String(value || '').toLowerCase().trim();

const inferFromName = (name) => {
  const n = normalize(name);
  const hit = KEYWORD_CATEGORY_MAP.find((entry) => n.includes(entry.keyword));
  return hit?.category || 'Other';
};

const run = async () => {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/nexwear');

  const products = await Product.find({}, 'name category').lean();
  const productCategoryByName = new Map(products.map((p) => [normalize(p.name), p.category]));

  const orders = await Order.find({ status: 'Completed' });

  let changedOrders = 0;
  let changedItems = 0;

  for (const order of orders) {
    let orderUpdated = false;

    order.items = order.items.map((item) => {
      if (item.category && item.category !== 'Other') return item;

      const byName = productCategoryByName.get(normalize(item.name));
      const inferred = byName || inferFromName(item.name);

      if (inferred && item.category !== inferred) {
        orderUpdated = true;
        changedItems += 1;
        return { ...item.toObject(), category: inferred };
      }

      return item;
    });

    if (orderUpdated) {
      await order.save();
      changedOrders += 1;
    }
  }

  console.log(`✅ Backfill complete. Updated ${changedItems} item(s) across ${changedOrders} order(s).`);
  await mongoose.disconnect();
};

run().catch(async (error) => {
  console.error('❌ Backfill failed:', error.message);
  try {
    await mongoose.disconnect();
  } catch {
    // ignore
  }
  process.exit(1);
});