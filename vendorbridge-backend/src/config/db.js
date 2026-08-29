import mongoose from 'mongoose';
import { env } from './env.js';
import { logger } from '../utils/logger.js';

let embeddedMongo = null;

export const connectDB = async (uri = env.MONGO_URI) => {
  try {
    const conn = await mongoose.connect(uri, { serverSelectionTimeoutMS: 2500 });
    logger.info(`✅ MongoDB Connected to: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    if (env.NODE_ENV !== 'production' && (error.message.includes('ECONNREFUSED') || error.name === 'MongooseServerSelectionError')) {
      logger.warn(`⚠️ External MongoDB at ${uri} unavailable. Launching embedded local MongoDB database...`);
      try {
        const { MongoMemoryServer } = await import('mongodb-memory-server');
        embeddedMongo = await MongoMemoryServer.create({
          instance: {
            port: 27017,
            dbName: 'vendorbridge',
          },
        });
        const embeddedUri = embeddedMongo.getUri();
        const conn = await mongoose.connect(embeddedUri);
        logger.info(`✅ Embedded MongoDB Connected successfully at: ${embeddedUri}`);
        return conn;
      } catch (embErr) {
        logger.error(`❌ Embedded MongoDB launch failed: ${embErr.message}`);
        throw embErr;
      }
    }

    logger.error(`❌ MongoDB connection failed: ${error.message}`);
    if (env.NODE_ENV !== 'test') {
      process.exit(1);
    }
    throw error;
  }
};

export const disconnectDB = async () => {
  try {
    await mongoose.disconnect();
    if (embeddedMongo) {
      await embeddedMongo.stop();
    }
    logger.info('MongoDB disconnected');
  } catch (error) {
    logger.error(`Error disconnecting MongoDB: ${error.message}`);
  }
};
