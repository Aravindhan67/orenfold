import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import Product from '../models/Product.js';
import User from '../models/User.js';
import Order from '../models/Order.js';
import Newsletter from '../models/Newsletter.js';
import { isMongoConnected } from '../config/db.js';
import { seedProducts } from '../data/seedProducts.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOCAL_STORE_PATH = path.resolve(__dirname, '../../data/localStore.json');

const ADMIN_EMAIL = 'admin@orenfold.example';
const ADMIN_DEFAULT_PASS = 'admin123';

let storeCache = null;

function makeId() {
  return crypto.randomBytes(12).toString('hex');
}

function slugify(value) {
  return String(value)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function normalizeProductDoc(doc) {
  if (!doc) return null;
  const plain = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  return {
    ...plain,
    _id: String(plain._id),
  };
}

function normalizeOrderDoc(doc) {
  if (!doc) return null;
  const plain = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  return {
    ...plain,
    _id: String(plain._id),
  };
}

async function ensureLocalStore() {
  if (storeCache) return storeCache;

  await fs.mkdir(path.dirname(LOCAL_STORE_PATH), { recursive: true });
  try {
    const raw = await fs.readFile(LOCAL_STORE_PATH, 'utf8');
    storeCache = JSON.parse(raw);
    if (!Array.isArray(storeCache.products) || storeCache.products.length === 0) {
      throw new Error('Empty local store');
    }
    // Auto-upgrade any stale USD/low prices (< 500), missing ratings, or single-color products
    const bySlug = new Map(seedProducts.map((sp) => [sp.slug, sp]));
    let dirty = false;
    storeCache.products = storeCache.products.map((p) => {
      const fresh = bySlug.get(p.slug);
      if (!fresh) return p;
      const needsPrice = Number(p.price) < 500 || !p.rating;
      const needsColors = !Array.isArray(p.colors) || p.colors.length < fresh.colors.length;
      if (!needsPrice && !needsColors) return p;
      dirty = true;
      return {
        ...p,
        ...(needsPrice
          ? {
              price: fresh.price,
              compareAtPrice: fresh.compareAtPrice,
              rating: fresh.rating,
              reviewCount: fresh.reviewCount,
              badge: fresh.badge,
            }
          : {}),
        colors: fresh.colors,
        images: fresh.images,
        updatedAt: new Date().toISOString(),
      };
    });
    if (dirty) {
      console.log('[Seed] Synced updated prices, ratings, and multi-color options into local store.');
    }

    // Auto-insert any newly added seed products missing from the local store
    const existingSlugs = new Set(storeCache.products.map((p) => p.slug));
    const missingProducts = seedProducts.filter((sp) => !existingSlugs.has(sp.slug));
    if (missingProducts.length > 0) {
      const now = new Date().toISOString();
      for (const mp of missingProducts) {
        storeCache.products.push({
          _id: makeId(),
          ...mp,
          createdAt: now,
          updatedAt: now,
        });
      }
      dirty = true;
      console.log(`[Seed] Added ${missingProducts.length} new products to local store.`);
    }

    if (dirty) {
      await persistLocalStore();
    }
    return storeCache;
  } catch {
    const now = new Date().toISOString();
    const adminHash = await bcrypt.hash(ADMIN_DEFAULT_PASS, 10);
    const customerHash = await bcrypt.hash('customer123', 10);

    const seeded = seedProducts.map((p) => ({
      _id: makeId(),
      ...p,
      createdAt: now,
      updatedAt: now,
    }));

    const sampleOrder = {
      _id: makeId(),
      orderNumber: 'ORF-10421',
      userId: 'demo-customer-01',
      customerEmail: 'maya@orenfold.example',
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
          productId: seeded[0]._id,
          slug: seeded[0].slug,
          name: seeded[0].name,
          price: seeded[0].price,
          quantity: 1,
          size: 'M',
          color: seeded[0].colors[0].name,
          image: seeded[0].images[0],
        },
        {
          productId: seeded[1]._id,
          slug: seeded[1].slug,
          name: seeded[1].name,
          price: seeded[1].price,
          quantity: 1,
          size: 'M',
          color: seeded[1].colors[0].name,
          image: seeded[1].images[0],
        },
      ],
      paymentMethod: 'Card',
      subtotal: seeded[0].price + seeded[1].price,
      shippingFee: 0,
      total: seeded[0].price + seeded[1].price,
      status: 'Shipped',
      notes: 'Leave beside side gate.',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
      updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
    };

    storeCache = {
      products: seeded,
      users: [
        {
          _id: 'demo-admin-01',
          name: 'Orenfold Studio Admin',
          email: ADMIN_EMAIL,
          passwordHash: adminHash,
          role: 'admin',
          createdAt: now,
        },
        {
          _id: 'demo-customer-01',
          name: 'Maya Bennett',
          email: 'maya@orenfold.example',
          passwordHash: customerHash,
          role: 'customer',
          createdAt: now,
        },
      ],
      orders: [sampleOrder],
      newsletter: [],
    };

    await persistLocalStore();
    return storeCache;
  }
}

async function persistLocalStore() {
  if (!storeCache) return;
  await fs.writeFile(LOCAL_STORE_PATH, JSON.stringify(storeCache, null, 2), 'utf8');
}

export async function bootstrapSeedIfEmpty() {
  if (isMongoConnected()) {
    const existing = await Product.find({}, { slug: 1, colors: 1 }).lean();
    const existingMap = new Map(existing.map((p) => [p.slug, p]));
    const missing = seedProducts.filter((sp) => !existingMap.has(sp.slug));
    if (missing.length > 0) {
      await Product.insertMany(missing);
      console.log(`[Seed] Inserted ${missing.length} new products into MongoDB.`);
    }
    // Sync multi-color options onto any existing MongoDB products with fewer colors
    let updatedColors = 0;
    for (const sp of seedProducts) {
      const cur = existingMap.get(sp.slug);
      if (cur && (!Array.isArray(cur.colors) || cur.colors.length < sp.colors.length)) {
        await Product.updateOne({ slug: sp.slug }, { $set: { colors: sp.colors, images: sp.images } });
        updatedColors++;
      }
    }
    if (updatedColors > 0) {
      console.log(`[Seed] Updated color options on ${updatedColors} existing MongoDB products.`);
    }
    const adminExists = await User.findOne({ email: ADMIN_EMAIL });
    if (!adminExists) {
      const passwordHash = await bcrypt.hash(ADMIN_DEFAULT_PASS, 10);
      await User.create({
        name: 'Orenfold Studio Admin',
        email: ADMIN_EMAIL,
        passwordHash,
        role: 'admin',
      });
      console.log(`[Seed] Created admin user: ${ADMIN_EMAIL}`);
    }
  } else {
    await ensureLocalStore();
    console.log(`[Seed] Local JSON store ready with ${storeCache.products.length} products.`);
  }
}

export async function listProducts(query = {}) {
  const { category, gender, size, search, featured, bestseller, sort } = query;

  if (isMongoConnected()) {
    const filter = {};
    if (category && category !== 'All') filter.category = category;
    if (gender && gender !== 'All') {
      filter.gender = gender === 'Unisex' ? 'Unisex' : { $in: [gender, 'Unisex'] };
    }
    if (size && size !== 'All') filter.sizes = size;
    if (featured === 'true') filter.featured = true;
    if (bestseller === 'true') filter.bestseller = true;
    if (search) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { name: regex },
        { shortDescription: regex },
        { category: regex },
        { fabric: regex },
      ];
    }

    let sortObj = { createdAt: -1 };
    if (sort === 'price_asc') sortObj = { price: 1 };
    else if (sort === 'price_desc') sortObj = { price: -1 };
    else if (sort === 'name_asc') sortObj = { name: 1 };
    else if (sort === 'featured') sortObj = { featured: -1, bestseller: -1, createdAt: -1 };

    const docs = await Product.find(filter).sort(sortObj).lean();
    return docs.map(normalizeProductDoc);
  }

  const store = await ensureLocalStore();
  let items = [...store.products];

  if (category && category !== 'All') {
    items = items.filter((p) => p.category.toLowerCase() === category.toLowerCase());
  }
  if (gender && gender !== 'All') {
    items = items.filter((p) =>
      gender === 'Unisex' ? p.gender === 'Unisex' : p.gender === gender || p.gender === 'Unisex'
    );
  }
  if (size && size !== 'All') {
    items = items.filter((p) => Array.isArray(p.sizes) && p.sizes.includes(size));
  }
  if (featured === 'true') items = items.filter((p) => p.featured);
  if (bestseller === 'true') items = items.filter((p) => p.bestseller);
  if (search) {
    const q = search.trim().toLowerCase();
    items = items.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.fabric.toLowerCase().includes(q)
    );
  }

  if (sort === 'price_asc') items.sort((a, b) => a.price - b.price);
  else if (sort === 'price_desc') items.sort((a, b) => b.price - a.price);
  else if (sort === 'name_asc') items.sort((a, b) => a.name.localeCompare(b.name));
  else items.sort((a, b) => Number(b.featured) - Number(a.featured) || Number(b.bestseller) - Number(a.bestseller));

  return items;
}

export async function getProductBySlugOrId(identifier) {
  if (isMongoConnected()) {
    let doc = await Product.findOne({ slug: identifier }).lean();
    if (!doc && /^[0-9a-fA-F]{24}$/.test(identifier)) {
      doc = await Product.findById(identifier).lean();
    }
    return normalizeProductDoc(doc);
  }

  const store = await ensureLocalStore();
  return store.products.find((p) => p.slug === identifier || p._id === identifier) || null;
}

export async function createProduct(payload) {
  const slug = payload.slug ? slugify(payload.slug) : slugify(payload.name);
  const docData = {
    name: payload.name.trim(),
    slug,
    category: payload.category,
    gender: payload.gender || 'Unisex',
    price: Number(payload.price),
    compareAtPrice: payload.compareAtPrice ? Number(payload.compareAtPrice) : null,
    shortDescription: payload.shortDescription.trim(),
    description: (payload.description || payload.shortDescription).trim(),
    fabric: payload.fabric?.trim() || '100% Organic Cotton',
    fit: payload.fit?.trim() || 'Relaxed fit · True to size',
    care: payload.care?.trim() || 'Machine wash cold. Line dry.',
    origin: payload.origin?.trim() || 'Crafted in Portugal',
    sizes: Array.isArray(payload.sizes) && payload.sizes.length > 0 ? payload.sizes : ['S', 'M', 'L', 'XL'],
    colors:
      Array.isArray(payload.colors) && payload.colors.length > 0
        ? payload.colors
        : [{ name: 'Stone', hex: '#9A948A', image: payload.images?.[0] || '/images/prod-heavy-tee-bone.jpg' }],
    images:
      Array.isArray(payload.images) && payload.images.length > 0
        ? payload.images
        : ['/images/prod-heavy-tee-bone.jpg'],
    stock: Number.isFinite(Number(payload.stock)) ? Number(payload.stock) : 20,
    featured: Boolean(payload.featured),
    bestseller: Boolean(payload.bestseller),
    badge: payload.badge?.trim() || '',
  };

  if (isMongoConnected()) {
    const created = await Product.create(docData);
    return normalizeProductDoc(created);
  }

  const store = await ensureLocalStore();
  const exists = store.products.some((p) => p.slug === slug);
  const finalSlug = exists ? `${slug}-${Date.now().toString().slice(-4)}` : slug;
  const now = new Date().toISOString();
  const item = { _id: makeId(), ...docData, slug: finalSlug, createdAt: now, updatedAt: now };
  store.products.unshift(item);
  await persistLocalStore();
  return item;
}

export async function updateProduct(id, updates) {
  const cleanUpdates = { ...updates };
  if (cleanUpdates.price !== undefined) cleanUpdates.price = Number(cleanUpdates.price);
  if (cleanUpdates.stock !== undefined) cleanUpdates.stock = Number(cleanUpdates.stock);
  if (cleanUpdates.name && !cleanUpdates.slug) cleanUpdates.slug = slugify(cleanUpdates.name);

  if (isMongoConnected()) {
    const updated = await Product.findByIdAndUpdate(id, cleanUpdates, { new: true, runValidators: true }).lean();
    return normalizeProductDoc(updated);
  }

  const store = await ensureLocalStore();
  const idx = store.products.findIndex((p) => p._id === id || p.slug === id);
  if (idx === -1) return null;
  store.products[idx] = {
    ...store.products[idx],
    ...cleanUpdates,
    updatedAt: new Date().toISOString(),
  };
  await persistLocalStore();
  return store.products[idx];
}

export async function deleteProduct(id) {
  if (isMongoConnected()) {
    const deleted = await Product.findByIdAndDelete(id).lean();
    return Boolean(deleted);
  }

  const store = await ensureLocalStore();
  const initialLen = store.products.length;
  store.products = store.products.filter((p) => p._id !== id && p.slug !== id);
  if (store.products.length === initialLen) return false;
  await persistLocalStore();
  return true;
}

export async function findUserByEmail(email) {
  const normalized = email.toLowerCase().trim();
  if (isMongoConnected()) {
    const doc = await User.findOne({ email: normalized }).lean();
    return doc ? { ...doc, _id: String(doc._id) } : null;
  }
  const store = await ensureLocalStore();
  return store.users.find((u) => u.email === normalized) || null;
}

export async function findUserById(id) {
  if (isMongoConnected()) {
    const doc = await User.findById(id).lean();
    return doc ? { ...doc, _id: String(doc._id) } : null;
  }
  const store = await ensureLocalStore();
  return store.users.find((u) => u._id === id) || null;
}

export async function createUser({ name, email, passwordHash, phone = '', location = null, role = 'customer' }) {
  const normalized = email.toLowerCase().trim();
  const cleanLocation = location
    ? {
        displayName: location.displayName || '',
        street: location.street || '',
        city: location.city || '',
        state: location.state || '',
        postalCode: location.postalCode || '',
        country: location.country || 'India',
        lat: location.lat ?? null,
        lng: location.lng ?? null,
        updatedAt: new Date().toISOString(),
      }
    : null;

  if (isMongoConnected()) {
    const created = await User.create({
      name: name.trim(),
      email: normalized,
      phone: phone.trim(),
      passwordHash,
      role,
      location: cleanLocation,
    });
    return { ...created.toObject(), _id: String(created._id) };
  }
  const store = await ensureLocalStore();
  const newUser = {
    _id: makeId(),
    name: name.trim(),
    email: normalized,
    phone: phone.trim(),
    passwordHash,
    role,
    location: cleanLocation,
    createdAt: new Date().toISOString(),
  };
  store.users.push(newUser);
  await persistLocalStore();
  return newUser;
}

export async function updateUserLocation(id, location) {
  const cleanLocation = {
    displayName: location.displayName || '',
    street: location.street || '',
    city: location.city || '',
    state: location.state || '',
    postalCode: location.postalCode || '',
    country: location.country || 'India',
    lat: location.lat ?? null,
    lng: location.lng ?? null,
    updatedAt: new Date().toISOString(),
  };

  if (isMongoConnected()) {
    const updated = await User.findByIdAndUpdate(
      id,
      { location: cleanLocation },
      { new: true }
    ).lean();
    return updated ? { ...updated, _id: String(updated._id) } : null;
  }

  const store = await ensureLocalStore();
  const idx = store.users.findIndex((u) => u._id === id);
  if (idx === -1) return null;
  store.users[idx] = { ...store.users[idx], location: cleanLocation };
  await persistLocalStore();
  return store.users[idx];
}

export async function createOrder(orderData) {
  const orderNumber = `ORF-${Math.floor(10000 + Math.random() * 90000)}`;
  const payload = { ...orderData, orderNumber };

  if (isMongoConnected()) {
    const created = await Order.create(payload);
    return normalizeOrderDoc(created);
  }
  const store = await ensureLocalStore();
  const now = new Date().toISOString();
  const record = { _id: makeId(), ...payload, status: 'Placed', createdAt: now, updatedAt: now };
  store.orders.unshift(record);
  await persistLocalStore();
  return record;
}

export async function listOrdersForUser(userId, email) {
  if (isMongoConnected()) {
    const filter = email ? { $or: [{ userId }, { customerEmail: email.toLowerCase() }] } : { userId };
    const docs = await Order.find(filter).sort({ createdAt: -1 }).lean();
    return docs.map(normalizeOrderDoc);
  }
  const store = await ensureLocalStore();
  return store.orders.filter(
    (o) => (userId && o.userId === userId) || (email && o.customerEmail === email.toLowerCase())
  );
}

export async function listAllOrders() {
  if (isMongoConnected()) {
    const docs = await Order.find().sort({ createdAt: -1 }).lean();
    return docs.map(normalizeOrderDoc);
  }
  const store = await ensureLocalStore();
  return [...store.orders];
}

export async function getOrderById(id) {
  if (isMongoConnected()) {
    const doc = await Order.findById(id).lean();
    return normalizeOrderDoc(doc);
  }
  const store = await ensureLocalStore();
  return store.orders.find((o) => o._id === id || o.orderNumber === id) || null;
}

export async function updateOrderStatus(id, status) {
  if (isMongoConnected()) {
    const updated = await Order.findByIdAndUpdate(id, { status }, { new: true, runValidators: true }).lean();
    return normalizeOrderDoc(updated);
  }
  const store = await ensureLocalStore();
  const idx = store.orders.findIndex((o) => o._id === id || o.orderNumber === id);
  if (idx === -1) return null;
  store.orders[idx] = { ...store.orders[idx], status, updatedAt: new Date().toISOString() };
  await persistLocalStore();
  return store.orders[idx];
}

export async function listAllUsers() {
  if (isMongoConnected()) {
    const docs = await User.find().select('-passwordHash').sort({ createdAt: -1 }).lean();
    return docs.map((u) => ({ ...u, _id: String(u._id) }));
  }
  const store = await ensureLocalStore();
  return store.users.map(({ passwordHash, ...rest }) => rest);
}

export async function addNewsletterEmail(email) {
  const normalized = email.toLowerCase().trim();
  if (isMongoConnected()) {
    await Newsletter.updateOne({ email: normalized }, { email: normalized }, { upsert: true });
    return { email: normalized, subscribed: true };
  }
  const store = await ensureLocalStore();
  if (!store.newsletter.includes(normalized)) {
    store.newsletter.push(normalized);
    await persistLocalStore();
  }
  return { email: normalized, subscribed: true };
}
