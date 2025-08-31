import { UserRepository, UserSearchFilters, PaginationOptions, UserSearchResult } from '../repositories/UserRepository';
import { User, UserRole } from '../entities/User';
import { JwtUtils } from '../utils/jwtUtils';
// import { ResponseHandler } from '../utils/responseHandler';
// import { Response } from 'express';

export interface UserRegistrationData {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  phone: string;
  city: string;
  country: string;
}

export interface UserLoginData {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: Omit<User, 'password' | 'hashPassword' | 'validatePassword' | 'toJSON'>;
  token: string;
}

export class UserService {
  private userRepository: UserRepository;

  constructor() {
    this.userRepository = new UserRepository();
  }

  async registerUser(userData: UserRegistrationData): Promise<User> {
    // Check if user already exists
    const existingUser = await this.userRepository.findByEmail(userData.email);
    if (existingUser) {
      throw new Error('User with this email already exists');
    }

    // Create new user
    const user = await this.userRepository.create(userData);
    return user;
  }

  async loginUser(loginData: UserLoginData): Promise<AuthResponse> {
    // Find user by email
    const user = await this.userRepository.findByEmail(loginData.email);
    if (!user) {
      throw new Error('Invalid email or password');
    }

    // Validate password
    const isValidPassword = await user.validatePassword(loginData.password);
    if (!isValidPassword) {
      throw new Error('Invalid email or password');
    }

    // Generate JWT token
    const token = JwtUtils.generateToken(user);

    // Return user data (without password) and token
    const userWithoutPassword = user.toJSON();
    return {
      user: userWithoutPassword,
      token
    };
  }

  async getUserById(userId: string): Promise<User | null> {
    return await this.userRepository.findById(userId);
  }

  async searchUsers(filters: UserSearchFilters, pagination: PaginationOptions): Promise<UserSearchResult> {
    return await this.userRepository.searchUsers(filters, pagination);
  }

  async updateUser(userId: string, updateData: Partial<User>): Promise<User | null> {
    // Check if user exists
    const existingUser = await this.userRepository.findById(userId);
    if (!existingUser) {
      throw new Error('User not found');
    }

    // If email is being updated, check for uniqueness
    if (updateData.email && updateData.email !== existingUser.email) {
      const emailExists = await this.userRepository.existsByEmail(updateData.email, userId);
      if (emailExists) {
        throw new Error('Email already exists');
      }
    }

    return await this.userRepository.update(userId, updateData);
  }

  async deleteUser(userId: string): Promise<boolean> {
    // Check if user exists
    const existingUser = await this.userRepository.findById(userId);
    if (!existingUser) {
      throw new Error('User not found');
    }

    return await this.userRepository.delete(userId);
  }

  async getUsersByRole(role: UserRole): Promise<User[]> {
    const result = await this.userRepository.searchUsers({ role }, { page: 1, limit: 1000 });
    return result.users;
  }

  async getUsersByCountry(country: string): Promise<User[]> {
    const result = await this.userRepository.searchUsers({ country }, { page: 1, limit: 1000 });
    return result.users;
  }

  async getDistinctCountries(): Promise<string[]> {
    return await this.userRepository.getDistinctCountries();
  }

  async getUserStatistics(): Promise<{
    totalUsers: number;
    adminCount: number;
    staffCount: number;
    countries: string[];
  }> {
    const [adminCount, staffCount, countries] = await Promise.all([
      this.userRepository.countByRole(UserRole.ADMIN),
      this.userRepository.countByRole(UserRole.STAFF),
      this.userRepository.getDistinctCountries()
    ]);

    const totalUsers = adminCount + staffCount;

    return {
      totalUsers,
      adminCount,
      staffCount,
      countries
    };
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void> {
    // Get user with password
    const user = await this.userRepository.findByIdWithPassword(userId);
    if (!user) {
      throw new Error('User not found');
    }

    // Validate current password
    const isValidPassword = await user.validatePassword(currentPassword);
    if (!isValidPassword) {
      throw new Error('Current password is incorrect');
    }

    // Update password
    await this.userRepository.update(userId, { password: newPassword });
  }
}
