const path = require('path');
const fs = require('fs');
const mongoose = require('mongoose');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const Product = require('../models/Product');

const uploadsDir = path.join(__dirname, '../uploads');

const args = process.argv.slice(2);
const isDryRun = args.includes('--dry-run');
const forceUpdate = args.includes('--force');

const normalize = (value) =>
  String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const extractOriginalName = (filename) => {
  const parts = filename.split('-');
  const probableOriginal = parts.length >= 3 ? parts.slice(2).join('-') : filename;
  return probableOriginal.replace(/\.[^.]+$/, '');
};

const aliases = {
  white: ['classic white shirt', 'white shirt'],
  jeans: ['slim fit jeans', 'jeans'],
  leather: ['leather jacket'],
  sport: ['sports sneakers', 'sneakers'],
  formal: ['formal trousers', 'trousers'],
  canvas: ['canvas backpack', 'backpack'],
  shorts: ['running shorts'],
  scarf: ['silk scarf', 'scarf'],
};

const findBestProduct = (products, keyword) => {
  const normalizedKeyword = normalize(keyword);
  const aliasCandidates = aliases[normalizedKeyword] || [normalizedKeyword];

  const scored = products
    .map((product) => {
      const name = normalize(product.name);
      const category = normalize(product.category);
      const description = normalize(product.description);
      const haystack = `${name} ${category} ${description}`.trim();

      let score = 0;

      for (const candidate of aliasCandidates) {
        const c = normalize(candidate);
        if (!c) continue;
        if (name === c) score += 100;
        if (name.includes(c)) score += 40;
        if (haystack.includes(c)) score += 20;
      }

      if (name.includes(normalizedKeyword)) score += 25;
      if (category.includes(normalizedKeyword)) score += 10;

      return { product, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score);

  return scored[0]?.product || null;
};

const run = async () => {
  if (!fs.existsSync(uploadsDir)) {
    console.error('❌ Uploads directory not found:', uploadsDir);
    process.exit(1);
  }

  const imageFiles = fs
    .readdirSync(uploadsDir)
    .filter((file) => /\.(jpg|jpeg|png|gif|webp)$/i.test(file));

  if (imageFiles.length === 0) {
    console.log('ℹ️ No image files found in uploads directory.');
    process.exit(0);
  }

  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/nexwear');

  const products = await Product.find({}).lean();
  const updatableProducts = forceUpdate ? products : products.filter((p) => !p.image);

  if (updatableProducts.length === 0) {
    console.log('ℹ️ No products eligible for mapping. Use --force to overwrite existing images.');
    await mongoose.disconnect();
    process.exit(0);
  }

  const updates = [];
  const matchedProductIds = new Set();

  for (const file of imageFiles) {
    const originalName = extractOriginalName(file);
    const keyword = normalize(originalName).split(' ')[0] || normalize(originalName);

    const candidates = updatableProducts.filter((p) => !matchedProductIds.has(String(p._id)));
    const product = findBestProduct(candidates, keyword);

    if (!product) continue;

    matchedProductIds.add(String(product._id));
    updates.push({
      productId: product._id,
      productName: product.name,
      imagePath: `/uploads/${file}`,
      sourceFile: file,
    });
  }

  if (updates.length === 0) {
    console.log('ℹ️ No confident matches found.');
    await mongoose.disconnect();
    process.exit(0);
  }

  console.log(`\nFound ${updates.length} mapping(s):`);
  updates.forEach((u) => {
    console.log(`- ${u.productName}  <-  ${u.sourceFile}`);
  });

  if (!isDryRun) {
    for (const update of updates) {
      await Product.findByIdAndUpdate(update.productId, { image: update.imagePath });
    }
    console.log(`\n✅ Updated ${updates.length} product image(s).`);
  } else {
    console.log('\n🧪 Dry run mode enabled. No database changes were made.');
  }

  const remainingWithoutImage = await Product.countDocuments({ image: { $in: [null, ''] } });
  console.log(`ℹ️ Products without image after run: ${remainingWithoutImage}`);

  await mongoose.disconnect();
};

run().catch(async (error) => {
  console.error('❌ Auto-map failed:', error.message);
  try {
    await mongoose.disconnect();
  } catch {
    // ignore
  }
  process.exit(1);
});