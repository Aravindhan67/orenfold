import mongoose from 'mongoose';

let usingMongo = false;
let lastDbError = null;
let hasUriConfigured = false;

/**
 * Normalizes a MongoDB URI by stripping accidental surrounding quotes and
 * appending a default database name when the URI points only to the cluster root.
 */
function resolveMongoUri() {
  let raw = (process.env.MONGODB_URI || process.env.MONGO_URI || '').trim();
  // Strip accidental wrapping quotes pasted into hosting dashboards (e.g. Render)
  if ((raw.startsWith('"') && raw.endsWith('"')) || (raw.startsWith("'") && raw.endsWith("'"))) {
    raw = raw.slice(1, -1).trim();
  }
  if (!raw) return '';
  const hasDbName = /mongodb(\+srv)?:\/\/[^/]+\/[^/?]+/.test(raw);
  if (hasDbName) return raw;
  const [base, query] = raw.split('?');
  const normalizedBase = base.endsWith('/') ? base.slice(0, -1) : base;
  return `${normalizedBase}/orenfold_store${query ? `?${query}` : ''}`;
}

function sanitizeErrorMessage(message) {
  if (!message) return 'Unknown MongoDB error';
  return String(message).replace(/mongodb(\+srv)?:\/\/[^\s'"]+/gi, 'mongodb://[redacted]');
}

/**
 * Attempts to connect to MongoDB (Atlas or local) via Mongoose.
 * If unreachable, gracefully falls back to the local JSON store while keeping
 * a sanitized diagnostic error for /api/health.
 */
export async function connectDatabase() {
  const uri = resolveMongoUri();
  hasUriConfigured = Boolean(uri);

  if (!uri) {
    lastDbError = 'MONGODB_URI environment variable is not set.';
    console.warn('[DB] No MONGODB_URI configured — using local JSON store fallback (ephemeral on Render!).');
    usingMongo = false;
    return false;
  }

  try {
    mongoose.connection.on('connected', () => {
      usingMongo = true;
      lastDbError = null;
    });
    mongoose.connection.on('disconnected', () => {
      usingMongo = false;
    });

    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 12000,
      family: 4,
    });
    usingMongo = true;
    lastDbError = null;
    console.log(`[DB] Connected to MongoDB: ${mongoose.connection.name}`);
    return true;
  } catch (error) {
    usingMongo = false;
    lastDbError = sanitizeErrorMessage(error.message);
    console.error(`[DB] MongoDB connection failed: ${lastDbError}`);
    console.warn('[DB] Falling back to local JSON store (accounts/orders will NOT persist across restarts!).');
    return false;
  }
}

export function isMongoConnected() {
  return usingMongo && mongoose.connection.readyState === 1;
}

export function getDatabaseDiagnostics() {
  return {
    connected: isMongoConnected(),
    mode: isMongoConnected() ? 'mongodb' : 'local-json-fallback',
    mongoUriConfigured: hasUriConfigured,
    databaseName: isMongoConnected() ? mongoose.connection.name : null,
    error: isMongoConnected() ? null : lastDbError,
  };
}
