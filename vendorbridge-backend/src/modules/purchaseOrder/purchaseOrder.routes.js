import { Router } from 'express';
import * as poController from './purchaseOrder.controller.js';
import { verifyJWT } from '../../middlewares/auth.middleware.js';
import { authorizeRoles } from '../../middlewares/rbac.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import { updatePOStatusSchema } from './purchaseOrder.validation.js';

const router = Router();

router.use(verifyJWT);

router.get(
  '/',
  authorizeRoles('procurement_officer', 'admin', 'manager', 'vendor'),
  poController.getPOs
);

router.get(
  '/:id',
  authorizeRoles('procurement_officer', 'admin', 'manager', 'vendor'),
  poController.getPO
);

router.get(
  '/:id/pdf',
  authorizeRoles('procurement_officer', 'admin', 'vendor'),
  poController.downloadPOPDF
);

router.patch(
  '/:id/status',
  authorizeRoles('procurement_officer', 'admin', 'vendor'),
  validate(updatePOStatusSchema),
  poController.updateStatus
);

export default router;
