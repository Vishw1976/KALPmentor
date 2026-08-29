import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import mongoSanitize from 'express-mongo-sanitize';
import rateLimit from 'express-rate-limit';
import morgan from 'morgan';

import { env } from './config/env.js';
import { errorHandler } from './middlewares/error.middleware.js';
import { ApiError } from './utils/ApiError.js';
import { ApiResponse } from './utils/ApiResponse.js';

// Route imports
import authRoutes from './modules/auth/auth.routes.js';
import usersRoutes from './modules/users/users.routes.js';
import vendorsRoutes from './modules/vendors/vendors.routes.js';
import rfqRoutes from './modules/rfq/rfq.routes.js';
import quotationRoutes from './modules/quotation/quotation.routes.js';
import approvalRoutes from './modules/approval/approval.routes.js';
import poRoutes from './modules/purchaseOrder/purchaseOrder.routes.js';
import invoiceRoutes from './modules/invoice/invoice.routes.js';
import activityLogRoutes from './modules/activityLog/activityLog.routes.js';
import notificationRoutes from './modules/notification/notification.routes.js';
import reportsRoutes from './modules/reports/reports.routes.js';

const app = express();

// Security HTTP headers
app.use(helmet());

// CORS configuration
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, Postman) or matched origin
      callback(null, true);
    },
    credentials: true,
  })
);

// Request parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Data sanitization against NoSQL injection
app.use(mongoSanitize());

// HTTP Request logging
if (env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Rate limiting on auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    statusCode: 429,
    message: 'Too many requests from this IP, please try again after 15 minutes',
  },
});

import { seedRichDemoData } from './scripts/seedData.js';

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json(
    ApiResponse.success(
      {
        status: 'UP',
        timestamp: new Date(),
        uptime: process.uptime(),
        environment: env.NODE_ENV,
      },
      'VendorBridge API is healthy'
    )
  );
});

// Demo Data Seed Trigger
app.post('/api/v1/seed', async (req, res) => {
  try {
    await seedRichDemoData();
    res.status(200).json(ApiResponse.success(null, 'Demo data seeded successfully across all modules'));
  } catch (err) {
    res.status(500).json(ApiResponse.success(null, `Seeding failed: ${err.message}`, 500));
  }
});

// API Routes mounting (/api/v1)
app.use('/api/v1/auth', authLimiter, authRoutes);
app.use('/api/v1/users', usersRoutes);
app.use('/api/v1/vendors', vendorsRoutes);
app.use('/api/v1/rfqs', rfqRoutes);
app.use('/api/v1/quotations', quotationRoutes);
app.use('/api/v1/approvals', approvalRoutes);
app.use('/api/v1/purchase-orders', poRoutes);
app.use('/api/v1/invoices', invoiceRoutes);
app.use('/api/v1/activity-logs', activityLogRoutes);
app.use('/api/v1/notifications', notificationRoutes);
app.use('/api/v1/reports', reportsRoutes);

// Catch 404 for undefined routes
app.use('*', (req, res, next) => {
  next(ApiError.notFound(`Cannot find endpoint ${req.originalUrl} on this server`));
});

// Centralized error handling middleware
app.use(errorHandler);

export default app;
