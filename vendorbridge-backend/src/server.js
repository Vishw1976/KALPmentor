import http from 'http';
import app from './app.js';
import { env } from './config/env.js';
import { connectDB, disconnectDB } from './config/db.js';
import { initSocketIO } from './sockets/notification.socket.js';
import { initCronJobs } from './jobs/rfqDeadline.cron.js';
import { logger } from './utils/logger.js';

import { seedRichDemoData } from './scripts/seedData.js';

const httpServer = http.createServer(app);

// Bootstrap WebSockets
initSocketIO(httpServer);

// Start server
const startServer = async () => {
  try {
    await connectDB();
    await seedRichDemoData();

    // Start background cron jobs
    initCronJobs();

    httpServer.listen(env.PORT, () => {
      logger.info(`🚀 VendorBridge Backend running on http://localhost:${env.PORT} in ${env.NODE_ENV} mode`);
    });
  } catch (error) {
    logger.error(`❌ Failed to start server: ${error.message}`);
    process.exit(1);
  }
};

// Graceful shutdown handlers
const shutdown = async () => {
  logger.info('Gracefully shutting down server...');
  httpServer.close(async () => {
    logger.info('HTTP server closed');
    await disconnectDB();
    process.exit(0);
  });
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

if (process.env.NODE_ENV !== 'test') {
  startServer();
}

export { httpServer };
