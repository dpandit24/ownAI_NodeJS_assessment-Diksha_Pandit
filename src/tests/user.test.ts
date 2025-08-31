import request from 'supertest';
import app from '../app';
import { AppDataSource } from '../config/database';

describe('User API Tests', () => {
  let authToken: string;
  let userId: string;

  beforeAll(async () => {
    // Initialize test database connection
    if (!AppDataSource.isInitialized) {
      await AppDataSource.initialize();
    }
  });

  afterAll(async () => {
    // Close database connection
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
  });

  describe('POST /api/auth/register', () => {
    it('should register a new user successfully', async () => {
      const userData = {
        name: 'Test User',
        email: 'test@example.com',
        password: 'TestPass123',
        role: 'staff',
        phone: '+1234567890',
        city: 'Test City',
        country: 'Test Country'
      };

      const response = await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.email).toBe(userData.email);
      expect(response.body.data.name).toBe(userData.name);
      expect(response.body.data.password).toBeUndefined(); // Password should not be returned
    });

    it('should return validation error for invalid email', async () => {
      const invalidUserData = {
        name: 'Test User',
        email: 'invalid-email',
        password: 'TestPass123',
        role: 'staff',
        phone: '+1234567890',
        city: 'Test City',
        country: 'Test Country'
      };

      const response = await request(app)
        .post('/api/auth/register')
        .send(invalidUserData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBeDefined();
    });

    it('should return error for duplicate email', async () => {
      const userData = {
        name: 'Another User',
        email: 'test@example.com', // Same email as previous test
        password: 'TestPass123',
        role: 'staff',
        phone: '+1234567890',
        city: 'Test City',
        country: 'Test Country'
      };

      const response = await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('already exists');
    });
  });

  describe('POST /api/auth/login', () => {
    it('should login successfully with valid credentials', async () => {
      const loginData = {
        email: 'test@example.com',
        password: 'TestPass123'
      };

      const response = await request(app)
        .post('/api/auth/login')
        .send(loginData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.token).toBeDefined();
      expect(response.body.data.user.email).toBe(loginData.email);

      // Store token for subsequent tests
      authToken = response.body.data.token;
      userId = response.body.data.user.id;
    });

    it('should return error for invalid credentials', async () => {
      const invalidLoginData = {
        email: 'test@example.com',
        password: 'WrongPassword'
      };

      const response = await request(app)
        .post('/api/auth/login')
        .send(invalidLoginData)
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Invalid email or password');
    });
  });

  describe('GET /api/auth/users/:userId', () => {
    it('should return user details for authenticated user', async () => {
      const response = await request(app)
        .get(`/api/auth/users/${userId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(userId);
      expect(response.body.data.email).toBe('test@example.com');
    });

    it('should return 401 for unauthenticated request', async () => {
      await request(app)
        .get(`/api/auth/users/${userId}`)
        .expect(401);
    });
  });

  describe('PUT /api/auth/users/:userId', () => {
    it('should update user successfully', async () => {
      const updateData = {
        name: 'Updated Test User',
        city: 'Updated City'
      };

      const response = await request(app)
        .put(`/api/auth/users/${userId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe(updateData.name);
      expect(response.body.data.city).toBe(updateData.city);
    });
  });

  describe('GET /api/auth/users (Admin Only)', () => {
    it('should return 403 for non-admin user', async () => {
      await request(app)
        .get('/api/auth/users')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(403);
    });
  });

  describe('Health Check', () => {
    it('should return health status', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.status).toBe('OK');
    });
  });
});
