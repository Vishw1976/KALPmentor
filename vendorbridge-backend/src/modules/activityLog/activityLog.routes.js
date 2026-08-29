import { Router } from 'express';
import * as activityLogController from './activityLog.controller.js';
import { verifyJWT } from '../../middlewares/auth.middleware.js';

const router = Router();

router.use(verifyJWT);

router.get('/', activityLogController.getActivityLogs);

export default router;
