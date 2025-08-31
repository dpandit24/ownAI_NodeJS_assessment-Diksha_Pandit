import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  BeforeInsert,
  BeforeUpdate,
} from 'typeorm';
import { IsEmail, MinLength, IsEnum, IsNotEmpty } from 'class-validator';
import bcrypt from 'bcryptjs';

export enum UserRole {
  ADMIN = 'admin',
  STAFF = 'staff'
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 100 })
  @IsNotEmpty({ message: 'Name is required' })
  name!: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  @IsEmail({}, { message: 'Invalid email format' })
  @IsNotEmpty({ message: 'Email is required' })
  email!: string;

  @Column({ type: 'varchar', length: 255, select: false })
  @MinLength(6, { message: 'Password must be at least 6 characters long' })
  @IsNotEmpty({ message: 'Password is required' })
  password!: string;

  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.STAFF
  })
  @IsEnum(UserRole, { message: 'Role must be either admin or staff' })
  role!: UserRole;

  @Column({ type: 'varchar', length: 20 })
  @IsNotEmpty({ message: 'Phone is required' })
  phone!: string;

  @Column({ type: 'varchar', length: 100 })
  @IsNotEmpty({ message: 'City is required' })
  city!: string;

  @Column({ type: 'varchar', length: 100 })
  @IsNotEmpty({ message: 'Country is required' })
  country!: string;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @BeforeInsert()
  @BeforeUpdate()
  async hashPassword(): Promise<void> {
    if (this.password && this.password.length < 60) {
      const salt = await bcrypt.genSalt(12);
      this.password = await bcrypt.hash(this.password, salt);
    }
  }

  async validatePassword(password: string): Promise<boolean> {
    return bcrypt.compare(password, this.password);
  }

  toJSON(): Pick<this, 'id' | 'name' | 'email' | 'role' | 'phone' | 'city' | 'country' | 'createdAt' | 'updatedAt'> {
    const { password, ...userWithoutPassword } = this;
    return userWithoutPassword;
  }
}
