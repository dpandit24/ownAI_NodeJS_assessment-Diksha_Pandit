import { Request, Response, NextFunction } from 'express';
import { JwtUtils, JwtPayload } from '../utils/jwtUtils';
import { ResponseHandler } from '../utils/responseHandler';
import { UserRole } from '../entities/User';

export interface AuthenticatedRequest extends Request {
  user?: JwtPayload;
}

export class AuthMiddleware {
  static authenticate(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
    try {
      const authHeader = req.headers.authorization;
      const token = JwtUtils.extractTokenFromHeader(authHeader);
      
      if (JwtUtils.isTokenExpired(token)) {
        ResponseHandler.unauthorized(res, 'Token has expired');
        return;
      }

      const decoded = JwtUtils.verifyToken(token);
      req.user = decoded;
      next();
    } catch (error) {
      ResponseHandler.unauthorized(res, error instanceof Error ? error.message : 'Authentication failed');
    }
  }

  static requireRole(allowedRoles: UserRole[]) {
    return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
      if (!req.user) {
        ResponseHandler.unauthorized(res, 'Authentication required');
        return;
      }

      if (!allowedRoles.includes(req.user.role as UserRole)) {
        ResponseHandler.forbidden(res, `Access denied. Required roles: ${allowedRoles.join(', ')}`);
        return;
      }

      next();
    };
  }

  static requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
    if (!req.user) {
      ResponseHandler.unauthorized(res, 'Authentication required');
      return;
    }

    if (req.user.role !== UserRole.ADMIN) {
      ResponseHandler.forbidden(res, 'Admin access required');
      return;
    }

    next();
  }

  static requireUserOrAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
    if (!req.user) {
      ResponseHandler.unauthorized(res, 'Authentication required');
      return;
    }

    // Allow both user and admin roles
    if (req.user.role !== UserRole.ADMIN && req.user.role !== UserRole.STAFF) {
      ResponseHandler.forbidden(res, 'Valid user role required');
      return;
    }

    next();
  }

  static canAccessUserData(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
    if (!req.user) {
      ResponseHandler.unauthorized(res, 'Authentication required');
      return;
    }

    const requestedUserId = req.params['userId'] as string;
    
    // Admin can access any user's data
    if (req.user.role === UserRole.ADMIN) {
      next();
      return;
    }

    // Regular users can only access their own data
    if (req.user.userId !== requestedUserId) {
      ResponseHandler.forbidden(res, 'You can only access your own user data');
      return;
    }

    next();
  }
}
