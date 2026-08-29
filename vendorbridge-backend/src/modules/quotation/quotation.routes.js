import { Router } from 'express';
import * as quotationController from './quotation.controller.js';
import { verifyJWT } from '../../middlewares/auth.middleware.js';
import { authorizeRoles } from '../../middlewares/rbac.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import {
  submitQuotationSchema,
  reviseQuotationSchema,
  shortlistQuotationSchema,
} from './quotation.validation.js';

const router = Router();

router.use(verifyJWT);

// RFQ scoped quotation routes
router.post(
  '/rfqs/:id/quotations',
  authorizeRoles('vendor', 'admin'),
  validate(submitQuotationSchema),
  quotationController.submitQuotation
);

router.get(
  '/rfqs/:id/quotations',
  authorizeRoles('procurement_officer', 'admin', 'manager', 'vendor'),
  quotationController.getRFQQuotations
);

// Quotation entity routes
router.patch(
  '/:id',
  authorizeRoles('vendor', 'admin'),
  validate(reviseQuotationSchema),
  quotationController.reviseQuotation
);

router.post(
  '/:id/shortlist',
  authorizeRoles('procurement_officer', 'admin'),
  validate(shortlistQuotationSchema),
  quotationController.shortlistQuotation
);

export default router;
