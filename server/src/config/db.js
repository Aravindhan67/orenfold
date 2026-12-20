import mongoose from 'mongoose';

let usingMongo = false;

/**
 * Normalizes a MongoDB URI by appending a default database name when the
 * connection string points only to the cluster root.
 */
function resolveMongoUri() {
  const raw = (process.env.MONGODB_URI || process.env.MONGO_URI || '').trim();
  if (!raw) return '';
  // If already contains a database path before ?query, return as-is
  const hasDbName = /mongodb(\+srv)?:\/\/[^/]+\/[^/?]+/.test(raw);
  if (hasDbName) return raw;
  const [base, query] = raw.split('?');
  const normalizedBase = base.endsWith('/') ? base.slice(0, -1) : base;
  return `${normalizedBase}/orenfold_store${query ? `?${query}` : ''}`;
}

/**
 * Attempts to connect to MongoDB (Atlas or local) via Mongoose.
 * If unreachable, gracefully falls back to the local JSON store so the UI
 * stays testable offline while logging a clear diagnostic message.
 */
export async function connectDatabase() {
  const uri = resolveMongoUri();

  if (!uri) {
    console.log('[DB] No MONGODB_URI configured — using local JSON store fallback (server/data/localStore.json).');
    usingMongo = false;
    return false;
  }

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
    usingMongo = true;
    console.log(`[DB] Connected to MongoDB Atlas/instance: ${mongoose.connection.name}`);
    return true;
  } catch (error) {
    usingMongo = false;
    console.warn(`[DB] MongoDB unreachable (${error.message}). Switching to local JSON store fallback.`);
    return false;
  }
}

export function isMongoConnected() {
  return usingMongo && mongoose.connection.readyState === 1;
}
