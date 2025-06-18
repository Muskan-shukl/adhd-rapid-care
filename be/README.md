# ADHD Rapid Care Backend API

## 🚀 Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Variables

Create a `.env` file in the `be` folder with the following content:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
MONGO_URI=mongodb://localhost:27017/adhd-rapid-care

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# CORS Configuration
CLIENT_URL=http://localhost:3000
```

### 3. Start the Server

**Development mode:**

```bash
npm run dev
```

**Production mode:**

```bash
npm start
```

## 📁 Project Structure

```
be/
├── config/
│   └── db.js                 # Database connection
├── controllers/
│   └── userController.js     # User and patient management
├── middlewares/
│   ├── authMiddleware.js     # JWT authentication
│   └── errorMiddleware.js    # Error handling
├── models/
│   ├── User.js              # User model
│   └── PatientProfile.js    # Patient profile model
├── routes/
│   └── userRoutes.js        # User API routes
├── app.js                   # Express app configuration
├── server.js               # Server entry point
└── package.json
```

## 🔗 API Endpoints

### Authentication

- `POST /api/users/register` - Register new user
- `POST /api/users/login` - Login user

### User Management

- `GET /api/users/profile` - Get user profile (Protected)
- `PUT /api/users/profile` - Update user profile (Protected)
- `GET /api/users/all` - Get all users (Admin only)

### Patient Management

- `GET /api/users/patients` - Get all patients (Medical staff only)
- `PUT /api/users/assign-psychiatrist` - Assign psychiatrist to patient (Admin/Nurse only)

### Health Check

- `GET /api/health` - API health status
- `GET /` - Welcome message

## 🏥 User Roles

- **patient** (default) - Automatically creates PatientProfile
- **psychiatrist** - Medical professional
- **nurse** - Nursing staff
- **admin** - System administrator
- **support** - Support staff

## 🔧 Features

✅ **Automatic Patient Profile Creation**: When a user registers with role "patient", a PatientProfile is automatically created

✅ **JWT Authentication**: Secure token-based authentication

✅ **Role-based Access Control**: Different permissions for different user roles

✅ **Password Hashing**: Secure password storage with bcrypt

✅ **Error Handling**: Comprehensive error handling middleware

✅ **Database Models**: Well-structured MongoDB models with Mongoose

## 📋 Register Patient Example

```json
POST /api/users/register
{
  "email": "patient@example.com",
  "password": "securepassword",
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+1234567890",
  "countryCode": "US",
  "timezone": "UTC-5"
}
```

This will automatically:

1. Create a User with role "patient"
2. Create a PatientProfile linked to the user
3. Return JWT token for authentication

## 🔒 Protected Routes

Include JWT token in Authorization header:

```
Authorization: Bearer <your-jwt-token>
```
