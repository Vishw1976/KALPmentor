import { Router } from 'express';
import * as rfqController from './rfq.controller.js';
import { verifyJWT } from '../../middlewares/auth.middleware.js';
import { authorizeRoles } from '../../middlewares/rbac.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import {
  createRFQSchema,
  updateRFQSchema,
  publishRFQSchema,
} from './rfq.validation.js';

const router = Router();

router.use(verifyJWT);

router.post(
  '/',
  authorizeRoles('procurement_officer', 'admin'),
  validate(createRFQSchema),
  rfqController.createRFQ
);

router.get(
  '/',
  authorizeRoles('admin', 'procurement_officer', 'manager', 'vendor'),
  rfqController.getRFQs
);

router.get(
  '/:id',
  authorizeRoles('admin', 'procurement_officer', 'manager', 'vendor'),
  rfqController.getRFQ
);

router.patch(
  '/:id',
  authorizeRoles('procurement_officer', 'admin'),
  validate(updateRFQSchema),
  rfqController.updateRFQ
);

router.post(
  '/:id/publish',
  authorizeRoles('procurement_officer', 'admin'),
  validate(publishRFQSchema),
  rfqController.publishRFQ
);

import * as quotationController from '../quotation/quotation.controller.js';
import { submitQuotationSchema } from '../quotation/quotation.validation.js';

router.post(
  '/:id/quotations',
  authorizeRoles('vendor', 'admin'),
  validate(submitQuotationSchema),
  quotationController.submitQuotation
);

router.get(
  '/:id/quotations',
  authorizeRoles('procurement_officer', 'admin', 'manager', 'vendor'),
  quotationController.getRFQQuotations
);

export default router;
