import { AppDataSource } from '../config/database';
import { User, UserRole } from '../entities/User';
import bcrypt from 'bcryptjs';

export const createAdminUser = async (): Promise<void> => {
  try {
    await AppDataSource.initialize();
    
    const userRepository = AppDataSource.getRepository(User);
    
    // Check if admin user already exists
    const existingAdmin = await userRepository.findOne({
      where: { email: 'admin@example.com' }
    });
    
    if (existingAdmin) {
      console.log('✅ Admin user already exists');
      return;
    }
    
    // Create admin user
    const hashedPassword = await bcrypt.hash('AdminPass123', 12);
    
    const adminUser = userRepository.create({
      name: 'System Administrator',
      email: 'admin@example.com',
      password: hashedPassword,
      role: UserRole.ADMIN,
      phone: '+1234567890',
      city: 'System City',
      country: 'System Country'
    });
    
    await userRepository.save(adminUser);
    
    console.log('✅ Admin user created successfully');
    console.log('📧 Email: admin@example.com');
    console.log('🔑 Password: AdminPass123');
    console.log('👤 Role: Admin');
    
  } catch (error) {
    console.error('❌ Failed to create admin user:', error);
  } finally {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
  }
};

// Run if called directly
if (require.main === module) {
  createAdminUser();
}
