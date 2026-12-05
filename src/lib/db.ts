import mongoose from 'mongoose';

/**
 * One Mongoose connection, reused across the process.
 *
 * Next.js reloads modules on every edit in development and runs each route in a
 * short-lived invocation in production, so a naive `mongoose.connect()` at
 * module scope opens a new pool on every reload and exhausts the server. The
 * connection and its in-flight promise are cached on `globalThis` so every
 * route, server component and server action shares exactly one pool.
 */

const MONGODB_URI = process.env.MONGODB_URI;

type Cache = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

// `var` so the declaration is hoisted onto globalThis and survives HMR.
// eslint-disable-next-line no-var
declare global {
  var _morphteesMongoose: Cache | undefined;
}

const cache: Cache = globalThis._morphteesMongoose ?? { conn: null, promise: null };
globalThis._morphteesMongoose = cache;

/**
 * Resolve to a live Mongoose connection, opening it once on first use.
 * Throws if `MONGODB_URI` is unset so misconfiguration fails loudly rather than
 * hanging. Callers that must never break the UI (the catalog reads) should wrap
 * this and fall back to static data on error.
 */
export async function connectToDatabase(): Promise<typeof mongoose> {
  if (!MONGODB_URI) {
    throw new Error('MONGODB_URI is not set. Add it to .env.local.');
  }

  if (cache.conn) return cache.conn;

  if (!cache.promise) {
    cache.promise = mongoose
      .connect(MONGODB_URI, {
        // fail fast instead of the 30s default when the cluster is unreachable
        serverSelectionTimeoutMS: 8000,
        bufferCommands: false,
      })
      .then((m) => m);
  }

  try {
    cache.conn = await cache.promise;
  } catch (err) {
    // let the next call retry rather than caching a rejected promise forever
    cache.promise = null;
    throw err;
  }

  return cache.conn;
}

/** True when a connection string is configured at all. */
export const isDatabaseConfigured = Boolean(MONGODB_URI);
