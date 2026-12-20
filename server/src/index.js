import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });
import { connectDatabase, getDatabaseDiagnostics } from './config/db.js';
import { bootstrapSeedIfEmpty } from './services/repository.js';
import productRoutes from './routes/productRoutes.js';
import authRoutes from './routes/authRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import newsletterRoutes from './routes/newsletterRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import { notFoundHandler, errorHandler } from './middleware/error.js';

const app = express();
const PORT = Number(process.env.PORT) || 5000;

const configuredOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((url) => url.trim().replace(/\/+$/, ''))
  .filter(Boolean);

const allowedOrigins = new Set([
  'https://orenfold.vercel.app',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  ...configuredOrigins,
]);

const corsOptions = {
  origin(origin, callback) {
    // Allow requests with no Origin header (curl, health checks, server-to-server)
    if (!origin) return callback(null, true);
    const normalized = origin.replace(/\/+$/, '');
    if (allowedOrigins.has(normalized) || /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(normalized)) {
      return callback(null, true);
    }
    return callback(new Error(`CORS blocked origin: ${origin}`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
app.use(express.json({ limit: '2mb' }));

// Health check endpoint with sanitized DB diagnostics
app.get('/api/health', (_req, res) => {
  const db = getDatabaseDiagnostics();
  res.json({
    ok: true,
    brand: 'Orenfold',
    database: db.mode,
    mongoUriConfigured: db.mongoUriConfigured,
    databaseName: db.databaseName,
    dbError: db.error,
    timestamp: new Date().toISOString(),
  });
});

// Mount API routes
app.use('/api/products', productRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/newsletter', newsletterRoutes);
app.use('/api/admin', adminRoutes);

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

async function start() {
  await connectDatabase();
  await bootstrapSeedIfEmpty();
  app.listen(PORT, () => {
    console.log(`[API] Orenfold server running at http://localhost:${PORT}`);
  });
}

start();
