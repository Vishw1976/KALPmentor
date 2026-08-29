import { Router } from 'express';
import * as approvalController from './approval.controller.js';
import { verifyJWT } from '../../middlewares/auth.middleware.js';
import { authorizeRoles } from '../../middlewares/rbac.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import { approvalDecisionSchema } from './approval.validation.js';

const router = Router();

router.use(verifyJWT);

router.get(
  '/',
  authorizeRoles('manager', 'admin', 'procurement_officer'),
  approvalController.getApprovals
);

router.patch(
  '/:id/decision',
  authorizeRoles('manager', 'admin'),
  validate(approvalDecisionSchema),
  approvalController.makeDecision
);

export default router;
