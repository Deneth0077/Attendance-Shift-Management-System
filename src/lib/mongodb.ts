import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI;

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
  isMemoryFallback: boolean;
}

declare global {
  // eslint-disable-next-line no-var
  var mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = global.mongooseCache || {
  conn: null,
  promise: null,
  isMemoryFallback: false,
};

if (!global.mongooseCache) {
  global.mongooseCache = cached;
}

export async function connectToDatabase(): Promise<{ isConnected: boolean; isFallback: boolean }> {
  if (cached.conn) {
    return { isConnected: true, isFallback: cached.isMemoryFallback };
  }

  if (!MONGODB_URI) {
    // Graceful fallback to memory store if no MongoDB URI is supplied
    cached.isMemoryFallback = true;
    return { isConnected: false, isFallback: true };
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      serverSelectionTimeoutMS: 3000,
    };

    cached.promise = mongoose.connect(MONGODB_URI, opts).then((m) => {
      cached.isMemoryFallback = false;
      return m;
    }).catch((err) => {
      console.warn('MongoDB connection failed, operating with fallback store:', err.message);
      cached.isMemoryFallback = true;
      return null as unknown as typeof mongoose;
    });
  }

  try {
    cached.conn = await cached.promise;
    return { isConnected: !!cached.conn, isFallback: cached.isMemoryFallback };
  } catch {
    cached.isMemoryFallback = true;
    return { isConnected: false, isFallback: true };
  }
}
