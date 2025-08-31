import { Router } from 'express';
import { UserController } from '../controllers/UserController';
import { AuthMiddleware } from '../middleware/authMiddleware';
import { ValidationMiddleware } from '../middleware/validationMiddleware';
import {
  userRegistrationSchema,
  userLoginSchema,
  userSearchSchema,
  userIdSchema
} from '../validations/userValidation';

const router = Router();
const userController = new UserController();

// Public routes (no authentication required)
router.post(
  '/register',
  ValidationMiddleware.validateBody(userRegistrationSchema),
  userController.register.bind(userController)
);

router.post(
  '/login',
  ValidationMiddleware.validateBody(userLoginSchema),
  userController.login.bind(userController)
);

// Protected routes (authentication required)
router.use(AuthMiddleware.authenticate);

// Admin-only routes
router.get(
  '/users',
  AuthMiddleware.requireAdmin,
  ValidationMiddleware.validateQuery(userSearchSchema),
  userController.getUsers.bind(userController)
);

router.get(
  '/statistics',
  AuthMiddleware.requireAdmin,
  userController.getUserStatistics.bind(userController)
);

router.get(
  '/countries',
  AuthMiddleware.requireAdmin,
  userController.getDistinctCountries.bind(userController)
);

// User and Admin routes (with proper access control)
router.get(
  '/users/:userId',
  ValidationMiddleware.validateParams(userIdSchema),
  AuthMiddleware.canAccessUserData,
  userController.getUserById.bind(userController)
);

router.put(
  '/users/:userId',
  ValidationMiddleware.validateParams(userIdSchema),
  AuthMiddleware.canAccessUserData,
  userController.updateUser.bind(userController)
);

router.delete(
  '/users/:userId',
  ValidationMiddleware.validateParams(userIdSchema),
  AuthMiddleware.requireAdmin,
  userController.deleteUser.bind(userController)
);

router.post(
  '/users/:userId/change-password',
  ValidationMiddleware.validateParams(userIdSchema),
  AuthMiddleware.canAccessUserData,
  userController.changePassword.bind(userController)
);

export default router;
