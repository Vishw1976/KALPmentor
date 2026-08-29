import { Router } from 'express';
import * as usersController from './users.controller.js';
import { verifyJWT } from '../../middlewares/auth.middleware.js';
import { authorizeRoles } from '../../middlewares/rbac.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import { updateRoleSchema } from './users.validation.js';

const router = Router();

router.use(verifyJWT);
router.use(authorizeRoles('admin'));

router.get('/', usersController.getUsers);
router.patch('/:id/role', validate(updateRoleSchema), usersController.updateRole);

export default router;
