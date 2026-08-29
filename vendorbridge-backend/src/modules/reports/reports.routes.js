import { Router } from 'express';
import * as reportsController from './reports.controller.js';
import { verifyJWT } from '../../middlewares/auth.middleware.js';
import { authorizeRoles } from '../../middlewares/rbac.middleware.js';

const router = Router();

router.use(verifyJWT);

router.get(
  '/vendor-performance',
  authorizeRoles('admin', 'manager', 'procurement_officer'),
  reportsController.getVendorPerformance
);

router.get(
  '/spending-summary',
  authorizeRoles('admin', 'manager', 'procurement_officer'),
  reportsController.getSpendingSummary
);

router.get(
  '/export',
  authorizeRoles('admin', 'manager'),
  reportsController.exportReport
);

export default router;
