# User Management API

A professional Node.js API for user management with authentication and CRUD operations, built with Express.js and TypeORM.

## 🚀 Features

- **User Authentication**: JWT-based login and registration
- **Role-Based Access Control**: Admin and Staff roles with proper permissions
- **User Management**: Full CRUD operations for users
- **Search & Filtering**: Advanced user search with pagination
- **Input Validation**: Comprehensive validation using Joi
- **Security**: Helmet, CORS, rate limiting, and secure password hashing
- **Professional Architecture**: Clean separation of concerns with Repository, Service, and Controller layers

## 🏗️ Architecture

```
src/
├── config/          # Database configuration
├── controllers/     # HTTP request handlers
├── entities/        # TypeORM entities
├── middleware/      # Authentication and validation middleware
├── repositories/    # Data access layer
├── routes/          # API route definitions
├── services/        # Business logic layer
├── utils/           # Utility functions
└── validations/     # Input validation schemas
```

## 🛠️ Technologies

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **TypeORM** - Object-relational mapping
- **MySQL** - Database
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Joi** - Input validation
- **TypeScript** - Type safety

## 📋 Prerequisites

- Node.js (v16 or higher)
- MySQL (v8.0 or higher)
- npm or yarn

## 🚀 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd user-management-api
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment setup**
   ```bash
   cp env.example .env
   ```
   
   Edit `.env` file with your database credentials:
   ```env
   DB_HOST=localhost
   DB_PORT=3306
   DB_USERNAME=your_username
   DB_PASSWORD=your_password
   DB_DATABASE=user_management_db
   JWT_SECRET=your-super-secret-jwt-key
   ```

4. **Database setup**
   ```bash
   # Create MySQL database
   mysql -u root -p
   CREATE DATABASE user_management_db;
   ```

5. **Run migrations** (if needed)
   ```bash
   npm run migration:run
   ```

## 🏃‍♂️ Running the Application

### Development Mode
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

The server will start on `http://localhost:3000`

## 📚 API Documentation

### Base URL
```
http://localhost:3000/api/auth
```

### Authentication Endpoints

#### 1. User Registration
```http
POST /register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "Password123",
  "role": "staff",
  "phone": "+1234567890",
  "city": "New York",
  "country": "USA"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": "uuid",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "staff",
    "phone": "+1234567890",
    "city": "New York",
    "country": "USA",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

#### 2. User Login
```http
POST /login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "Password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "uuid",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "staff",
      "phone": "+1234567890",
      "city": "New York",
      "country": "USA",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    },
    "token": "jwt_token_here"
  }
}
```

### Protected Endpoints

**Note:** All protected endpoints require the `Authorization` header:
```
Authorization: Bearer <jwt_token>
```

#### 3. List Users (Admin Only)
```http
GET /users?search=john&country=USA&page=1&limit=10
Authorization: Bearer <jwt_token>
```

**Query Parameters:**
- `search` (optional): Search by name or email
- `country` (optional): Filter by country
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10, max: 100)

**Response:**
```json
{
  "success": true,
  "message": "Users retrieved successfully",
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 25,
    "totalPages": 3
  }
}
```

#### 4. Get User Details
```http
GET /users/:userId
Authorization: Bearer <jwt_token>
```

**Access Control:**
- **Admin**: Can access any user's details
- **Staff**: Can only access their own details

#### 5. Update User
```http
PUT /users/:userId
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "name": "John Smith",
  "city": "Los Angeles"
}
```

#### 6. Delete User (Admin Only)
```http
DELETE /users/:userId
Authorization: Bearer <jwt_token>
```

#### 7. Change Password
```http
POST /users/:userId/change-password
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "currentPassword": "Password123",
  "newPassword": "NewPassword456"
}
```

#### 8. Get User Statistics (Admin Only)
```http
GET /statistics
Authorization: Bearer <jwt_token>
```

#### 9. Get Distinct Countries (Admin Only)
```http
GET /countries
Authorization: Bearer <jwt_token>
```

## 🔐 Role-Based Access Control

### Admin Role
- Full access to all endpoints
- Can view, create, update, and delete any user
- Access to statistics and system information

### Staff Role
- Can only access their own user data
- Cannot view other users' information
- Limited to personal profile management

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests in watch mode
npm run test:watch
```

## 📦 Scripts

```bash
# Development
npm run dev          # Start with nodemon

# Production
npm start            # Start production server

# Database
npm run migration:run     # Run migrations
npm run migration:generate # Generate migration
npm run migration:create   # Create migration
npm run migration:revert   # Revert migration

# Testing
npm test             # Run tests
```

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcrypt with salt rounds
- **Input Validation**: Comprehensive request validation
- **Rate Limiting**: Protection against brute force attacks
- **CORS Protection**: Configurable cross-origin resource sharing
- **Helmet**: Security headers
- **SQL Injection Protection**: TypeORM parameterized queries

## 🚨 Error Handling

The API provides consistent error responses:

```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error information"
}
```

**HTTP Status Codes:**
- `200` - Success
- `201` - Created
- `400` - Bad Request (Validation errors)
- `401` - Unauthorized (Authentication required)
- `403` - Forbidden (Insufficient permissions)
- `404` - Not Found
- `429` - Too Many Requests (Rate limit exceeded)
- `500` - Internal Server Error

## 📊 Database Schema

### Users Table
```sql
CREATE TABLE users (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin', 'staff') DEFAULT 'staff',
  phone VARCHAR(20) NOT NULL,
  city VARCHAR(100) NOT NULL,
  country VARCHAR(100) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_email (email),
  INDEX idx_role (role),
  INDEX idx_country (country)
);
```

## 🚀 Deployment

### Environment Variables
Ensure all required environment variables are set in production:

```env
NODE_ENV=production
DB_HOST=your_db_host
DB_PORT=3306
DB_USERNAME=your_db_user
DB_PASSWORD=your_db_password
DB_DATABASE=your_db_name
JWT_SECRET=your-super-secure-jwt-secret
JWT_EXPIRES_IN=24h
PORT=3000
```

### Production Considerations
- Use strong JWT secrets
- Enable HTTPS
- Configure proper CORS origins
- Set up database connection pooling
- Implement logging and monitoring
- Use PM2 or similar process manager

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions, please open an issue in the repository.

## 🔄 Changelog

### v1.0.0
- Initial release
- User authentication and management
- Role-based access control
- Search and filtering capabilities
- Comprehensive validation and error handling
