import { Repository, Like, FindOptionsWhere } from 'typeorm';
import { AppDataSource } from '../config/database';
import { User, UserRole } from '../entities/User';

export interface UserSearchFilters {
  search?: string;
  country?: string;
  role?: UserRole;
}

export interface PaginationOptions {
  page: number;
  limit: number;
}

export interface UserSearchResult {
  users: User[];
  total: number;
}

export class UserRepository {
  private repository: Repository<User>;

  constructor() {
    this.repository = AppDataSource.getRepository(User);
  }

  async create(userData: Partial<User>): Promise<User> {
    const user = this.repository.create(userData);
    return await this.repository.save(user);
  }

  async findById(id: string): Promise<User | null> {
    return await this.repository.findOne({
      where: { id },
      select: ['id', 'name', 'email', 'role', 'phone', 'city', 'country', 'createdAt', 'updatedAt']
    });
  }

  async findByEmail(email: string): Promise<User | null> {
    return await this.repository.findOne({
      where: { email },
      select: ['id', 'name', 'email', 'password', 'role', 'phone', 'city', 'country', 'createdAt', 'updatedAt']
    });
  }

  async findByIdWithPassword(id: string): Promise<User | null> {
    return await this.repository.findOne({
      where: { id }
    });
  }

  async searchUsers(filters: UserSearchFilters, pagination: PaginationOptions): Promise<UserSearchResult> {
    const { search, country, role } = filters;
    const { page, limit } = pagination;
    const skip = (page - 1) * limit;

    const whereConditions: FindOptionsWhere<User> = {};

    if (search) {
      whereConditions.name = Like(`%${search}%`);
    }

    if (country) {
      whereConditions.country = country;
    }

    if (role) {
      whereConditions.role = role;
    }

    const [users, total] = await this.repository.findAndCount({
      where: whereConditions,
      select: ['id', 'name', 'email', 'role', 'phone', 'city', 'country', 'createdAt', 'updatedAt'],
      order: { createdAt: 'DESC' },
      skip,
      take: limit
    });

    return { users, total };
  }

  async update(id: string, updateData: Partial<User>): Promise<User | null> {
    await this.repository.update(id, updateData);
    return await this.findById(id);
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.repository.delete(id);
    return result.affected !== 0;
  }

  async countByRole(role: UserRole): Promise<number> {
    return await this.repository.count({ where: { role } });
  }

  async countByCountry(country: string): Promise<number> {
    return await this.repository.count({ where: { country } });
  }

  async getDistinctCountries(): Promise<string[]> {
    const result = await this.repository
      .createQueryBuilder('user')
      .select('DISTINCT user.country', 'country')
      .getRawMany();

    return result.map(item => item.country);
  }

  async existsByEmail(email: string, excludeId?: string): Promise<boolean> {
    const query = this.repository.createQueryBuilder('user')
      .where('user.email = :email', { email });

    if (excludeId) {
      query.andWhere('user.id != :excludeId', { excludeId });
    }

    const count = await query.getCount();
    return count > 0;
  }
}
