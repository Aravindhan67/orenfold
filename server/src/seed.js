import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });
import bcrypt from 'bcryptjs';
import Product from './models/Product.js';
import User from './models/User.js';
import Order from './models/Order.js';
import { seedProducts } from './data/seedProducts.js';

function resolveMongoUri() {
  const raw = (process.env.MONGODB_URI || process.env.MONGO_URI || '').trim();
  if (!raw) return 'mongodb://127.0.0.1:27017/orenfold_store';
  const hasDbName = /mongodb(\+srv)?:\/\/[^/]+\/[^/?]+/.test(raw);
  if (hasDbName) return raw;
  const [base, query] = raw.split('?');
  const normalizedBase = base.endsWith('/') ? base.slice(0, -1) : base;
  return `${normalizedBase}/orenfold_store${query ? `?${query}` : ''}`;
}

async function runSeed() {
  const uri = resolveMongoUri();
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  console.log(`[Seed] Connected to MongoDB database: ${mongoose.connection.name}`);

  await Product.deleteMany({});
  const insertedProducts = await Product.insertMany(seedProducts);
  console.log(`[Seed] Seeded ${insertedProducts.length} clothing products.`);

  const adminEmail = 'admin@orenfold.example';
  let adminUser = await User.findOne({ email: adminEmail });
  if (!adminUser) {
    adminUser = await User.create({
      name: 'Orenfold Studio Admin',
      email: adminEmail,
      passwordHash: await bcrypt.hash('admin123', 10),
      role: 'admin',
    });
    console.log('[Seed] Created admin account: admin@orenfold.example / admin123');
  }

  const customerEmail = 'maya@orenfold.example';
  let customerUser = await User.findOne({ email: customerEmail });
  if (!customerUser) {
    customerUser = await User.create({
      name: 'Maya Bennett',
      email: customerEmail,
      passwordHash: await bcrypt.hash('customer123', 10),
      role: 'customer',
    });
    console.log('[Seed] Created customer account: maya@orenfold.example / customer123');
  }

  const existingOrder = await Order.findOne({ orderNumber: 'ORF-10421' });
  if (!existingOrder && insertedProducts.length >= 2) {
    await Order.create({
      orderNumber: 'ORF-10421',
      userId: String(customerUser._id),
      customerEmail,
      shippingAddress: {
        fullName: 'Maya Bennett',
        phone: '+1 555 014 8820',
        street: '412 Mercer Avenue, Apt 4B',
        city: 'Portland',
        state: 'OR',
        postalCode: '97209',
        country: 'United States',
      },
      items: [
        {
          productId: String(insertedProducts[0]._id),
          slug: insertedProducts[0].slug,
          name: insertedProducts[0].name,
          price: insertedProducts[0].price,
          quantity: 1,
          size: 'M',
          color: insertedProducts[0].colors[0].name,
          image: insertedProducts[0].images[0],
        },
        {
          productId: String(insertedProducts[1]._id),
          slug: insertedProducts[1].slug,
          name: insertedProducts[1].name,
          price: insertedProducts[1].price,
          quantity: 1,
          size: 'M',
          color: insertedProducts[1].colors[0].name,
          image: insertedProducts[1].images[0],
        },
      ],
      paymentMethod: 'Card',
      subtotal: insertedProducts[0].price + insertedProducts[1].price,
      shippingFee: 0,
      total: insertedProducts[0].price + insertedProducts[1].price,
      status: 'Shipped',
      notes: 'Leave beside side gate.',
    });
    console.log('[Seed] Created sample order ORF-10421.');
  }

  await mongoose.disconnect();
  console.log('[Seed] Complete.');
}

runSeed().catch((err) => {
  console.error('[Seed] Failed:', err.message);
  process.exit(1);
});
