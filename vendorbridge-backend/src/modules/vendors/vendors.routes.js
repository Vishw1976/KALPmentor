import { Router } from 'express';
import * as vendorsController from './vendors.controller.js';
import { verifyJWT } from '../../middlewares/auth.middleware.js';
import { authorizeRoles } from '../../middlewares/rbac.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import {
  updateVendorProfileSchema,
  updateVendorStatusSchema,
} from './vendors.validation.js';

const router = Router();

router.use(verifyJWT);

router.get('/', authorizeRoles('admin', 'procurement_officer'), vendorsController.getVendors);
router.get('/:id', authorizeRoles('admin', 'procurement_officer', 'vendor'), vendorsController.getVendor);
router.patch(
  '/:id',
  authorizeRoles('admin', 'vendor'),
  validate(updateVendorProfileSchema),
  vendorsController.updateVendor
);
router.patch(
  '/:id/status',
  authorizeRoles('admin'),
  validate(updateVendorStatusSchema),
  vendorsController.updateStatus
);

export default router;
