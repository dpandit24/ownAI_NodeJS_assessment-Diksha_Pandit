import { Request, Response } from 'express';
import { UserService } from '../services/UserService';
import { ResponseHandler } from '../utils/responseHandler';
import { AuthenticatedRequest } from '../middleware/authMiddleware';

export class UserController {
  private userService: UserService;

  constructor() {
    this.userService = new UserService();
  }

  async register(req: Request, res: Response): Promise<void> {
    try {
      const userData = req.body;
      const user = await this.userService.registerUser(userData);
      
      ResponseHandler.success(
        res,
        user.toJSON(),
        'User registered successfully',
        201
      );
    } catch (error) {
      ResponseHandler.error(
        res,
        error instanceof Error ? error.message : 'Registration failed',
        400
      );
    }
  }

  async login(req: Request, res: Response): Promise<void> {
    try {
      const loginData = req.body;
      const authResponse = await this.userService.loginUser(loginData);
      
      ResponseHandler.success(
        res,
        authResponse,
        'Login successful'
      );
    } catch (error) {
      ResponseHandler.error(
        res,
        error instanceof Error ? error.message : 'Login failed',
        401
      );
    }
  }

  async getUsers(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { search, country, page = 1, limit = 10 } = req.query;
      
      const filters = {
        search: search as string,
        country: country as string
      };

      const pagination = {
        page: parseInt(page as string),
        limit: parseInt(limit as string)
      };

      const result = await this.userService.searchUsers(filters, pagination);
      
      ResponseHandler.paginated(
        res,
        result.users.map(user => user.toJSON()),
        pagination.page,
        pagination.limit,
        result.total,
        'Users retrieved successfully'
      );
    } catch (error) {
      ResponseHandler.error(
        res,
        error instanceof Error ? error.message : 'Failed to retrieve users',
        500
      );
    }
  }

  async getUserById(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { userId } = req.params;
      const user = await this.userService.getUserById(userId as string);
      
      if (!user) {
        ResponseHandler.notFound(res, 'User not found');
        return;
      }
      
      ResponseHandler.success(
        res,
        user.toJSON(),
        'User details retrieved successfully'
      );
    } catch (error) {
      ResponseHandler.error(
        res,
        error instanceof Error ? error.message : 'Failed to retrieve user details',
        500
      );
    }
  }

  async updateUser(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { userId } = req.params;
      const updateData = req.body;
      
      const updatedUser = await this.userService.updateUser(userId as string, updateData);
      
      if (!updatedUser) {
        ResponseHandler.notFound(res, 'User not found');
        return;
      }
      
      ResponseHandler.success(
        res,
        updatedUser.toJSON(),
        'User updated successfully'
      );
    } catch (error) {
      ResponseHandler.error(
        res,
        error instanceof Error ? error.message : 'Failed to update user',
        400
      );
    }
  }

  async deleteUser(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { userId } = req.params;
      const deleted = await this.userService.deleteUser(userId as string);
      
      if (!deleted) {
        ResponseHandler.notFound(res, 'User not found');
        return;
      }
      
      ResponseHandler.success(
        res,
        null,
        'User deleted successfully'
      );
    } catch (error) {
      ResponseHandler.error(
        res,
        error instanceof Error ? error.message : 'Failed to delete user',
        400
      );
    }
  }

  async getUserStatistics(_: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const statistics = await this.userService.getUserStatistics();
      
      ResponseHandler.success(
        res,
        statistics,
        'User statistics retrieved successfully'
      );
    } catch (error) {
      ResponseHandler.error(
        res,
        error instanceof Error ? error.message : 'Failed to retrieve user statistics',
        500
      );
    }
  }

  async getDistinctCountries(_: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const countries = await this.userService.getDistinctCountries();
      
      ResponseHandler.success(
        res,
        countries,
        'Countries retrieved successfully'
      );
    } catch (error) {
      ResponseHandler.error(
        res,
        error instanceof Error ? error.message : 'Failed to retrieve countries',
        500
      );
    }
  }

  async changePassword(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { userId } = req.params;
      const { currentPassword, newPassword } = req.body;
      
      await this.userService.changePassword(userId as string, currentPassword, newPassword);
      
      ResponseHandler.success(
        res,
        null,
        'Password changed successfully'
      );
    } catch (error) {
      ResponseHandler.error(
        res,
        error instanceof Error ? error.message : 'Failed to change password',
        400
      );
    }
  }
}
