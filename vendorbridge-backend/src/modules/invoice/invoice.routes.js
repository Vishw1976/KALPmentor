import { Router } from 'express';
import * as invoiceController from './invoice.controller.js';
import { verifyJWT } from '../../middlewares/auth.middleware.js';
import { authorizeRoles } from '../../middlewares/rbac.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import {
  createInvoiceSchema,
  updateInvoiceStatusSchema,
} from './invoice.validation.js';

const router = Router();

router.use(verifyJWT);

router.post(
  '/',
  authorizeRoles('procurement_officer', 'admin'),
  validate(createInvoiceSchema),
  invoiceController.createInvoice
);

router.get(
  '/',
  authorizeRoles('procurement_officer', 'admin', 'manager', 'vendor'),
  invoiceController.getInvoices
);

router.get(
  '/:id',
  authorizeRoles('procurement_officer', 'admin', 'manager', 'vendor'),
  invoiceController.getInvoice
);

router.get(
  '/:id/pdf',
  authorizeRoles('procurement_officer', 'admin', 'vendor'),
  invoiceController.downloadInvoicePDF
);

router.post(
  '/:id/send-email',
  authorizeRoles('procurement_officer', 'admin'),
  invoiceController.sendEmail
);

router.patch(
  '/:id/status',
  authorizeRoles('procurement_officer', 'admin'),
  validate(updateInvoiceStatusSchema),
  invoiceController.updateStatus
);

export default router;
