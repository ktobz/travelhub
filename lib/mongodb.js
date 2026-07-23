const mongoose = require('mongoose');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/travelhub';

let cached = global.mongoose || { conn: null, promise: null };
let memoryServer = null;

if (!global.mongoose) {
  global.mongoose = cached;
}

async function startMemoryServer() {
  try {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create({
      instance: { dbName: 'travelhub', storageEngine: 'wiredTiger' }
    });
    return memoryServer.getUri();
  } catch (e) {
    console.error('Memory server start failed:', e.message);
    return null;
  }
}

async function connectDB() {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = { bufferCommands: false, serverSelectionTimeoutMS: 5000 };

    cached.promise = mongoose.connect(MONGODB_URI, opts).catch(async () => {
      console.log('Real MongoDB unavailable, starting in-memory instance...');
      const uri = await startMemoryServer();
      if (!uri) throw new Error('Could not start any MongoDB instance');
      console.log(`In-memory MongoDB running at ${uri}`);
      return mongoose.connect(uri, opts);
    });
  }

  try {
    cached.conn = await cached.promise;
    console.log('MongoDB connected successfully');
  } catch (e) {
    cached.promise = null;
    throw e;
  }

  return cached.conn;
}

async function disconnectDB() {
  if (cached.conn) {
    await mongoose.disconnect();
    cached.conn = null;
    cached.promise = null;
  }
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

module.exports = connectDB;
module.exports.disconnectDB = disconnectDB;
