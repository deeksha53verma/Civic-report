# Civic Reporter API

A comprehensive backend API for the Civic Issue Reporting System built for Smart India Hackathon.

## Features

- **User Authentication**: Phone number-based OTP authentication
- **Report Management**: Create, read, update reports with file uploads
- **Department Management**: Organize reports by departments
- **Real-time Analytics**: Comprehensive reporting and analytics
- **File Upload**: Cloudinary integration for photos and voice notes
- **Security**: JWT authentication, rate limiting, input validation
- **Geospatial Queries**: Location-based report filtering

## Tech Stack

- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT with refresh tokens
- **File Storage**: Cloudinary
- **Security**: Helmet, CORS, Rate Limiting
- **Validation**: Express Validator

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register user and send OTP
- `POST /api/auth/verify` - Verify OTP and get JWT token
- `POST /api/auth/resend-otp` - Resend OTP
- `POST /api/auth/refresh-token` - Refresh JWT token
- `GET /api/auth/profile` - Get user profile (protected)

### Reports
- `POST /api/reports` - Create new report (citizen)
- `GET /api/reports/my-reports` - Get user's reports (citizen)
- `GET /api/reports` - Get all reports (admin/department staff)
- `GET /api/reports/:id` - Get report by ID
- `PUT /api/reports/:id` - Update report (admin/department staff)
- `POST /api/reports/:id/feedback` - Add feedback (citizen)
- `GET /api/reports/analytics` - Get analytics (admin)

### Departments
- `GET /api/departments` - Get all departments
- `GET /api/departments/:id` - Get department by ID
- `POST /api/departments` - Create department (admin)
- `PUT /api/departments/:id` - Update department (admin)
- `DELETE /api/departments/:id` - Delete department (admin)
- `POST /api/departments/:id/staff` - Add staff to department (admin)
- `DELETE /api/departments/:id/staff/:staffId` - Remove staff from department (admin)

## Data Models

### User
```typescript
{
  phone: string;
  name: string;
  otp?: string;
  otpExpires?: Date;
  isVerified: boolean;
  role: 'citizen' | 'admin' | 'department_staff';
  reports: ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}
```

### Report
```typescript
{
  reportedBy: ObjectId;
  photoUrl?: string;
  voiceNoteUrl?: string;
  location: {
    lat: number;
    long: number;
    address?: string;
  };
  description: string;
  status: 'Pending' | 'InProgress' | 'Resolved' | 'Rejected';
  department?: ObjectId;
  assignedTo?: ObjectId;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  category: string;
  tags: string[];
  estimatedResolutionTime?: Date;
  actualResolutionTime?: Date;
  adminNotes?: string;
  citizenFeedback?: {
    rating: number;
    comment?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}
```

### Department
```typescript
{
  name: string;
  description?: string;
  contactInfo: {
    phone?: string;
    email?: string;
    address?: string;
  };
  staff: ObjectId[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
```

## Environment Variables

Create a `.env` file in the root directory:

```env
# Server Configuration
PORT=4000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/civic_reporter

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key
JWT_REFRESH_SECRET=your-super-secret-refresh-key
JWT_EXPIRE=24h
JWT_REFRESH_EXPIRE=7d

# Twilio Configuration (for OTP)
TWILIO_ACCOUNT_SID=your-twilio-account-sid
TWILIO_AUTH_TOKEN=your-twilio-auth-token
TWILIO_PHONE_NUMBER=your-twilio-phone-number

# Cloudinary Configuration
CLOUDINARY_CLOUD_NAME=your-cloudinary-cloud-name
CLOUDINARY_API_KEY=your-cloudinary-api-key
CLOUDINARY_API_SECRET=your-cloudinary-api-secret

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# CORS
CORS_ORIGIN=http://localhost:3000,http://localhost:3001

# File Upload
MAX_FILE_SIZE=10485760
ALLOWED_FILE_TYPES=image/jpeg,image/png,image/gif,audio/mpeg,audio/wav,audio/mp3
```

## Installation & Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Set up environment variables**:
   ```bash
   cp env.example .env
   # Edit .env with your configuration
   ```

3. **Start MongoDB**:
   ```bash
   # Make sure MongoDB is running on your system
   mongod
   ```

4. **Run the application**:
   ```bash
   # Development
   npm run dev
   
   # Production
   npm run build
   npm start
   ```

## Development

- **TypeScript**: Full TypeScript support with strict type checking
- **Hot Reload**: Nodemon for development with auto-restart
- **Linting**: ESLint and Prettier for code quality
- **Testing**: Jest for unit and integration tests

## Security Features

- **JWT Authentication**: Secure token-based authentication
- **Rate Limiting**: Prevent API abuse
- **Input Validation**: Comprehensive request validation
- **CORS**: Cross-origin resource sharing configuration
- **Helmet**: Security headers
- **File Upload Security**: File type and size validation

## API Documentation

The API follows RESTful conventions and returns consistent JSON responses:

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... },
  "pagination": { ... } // for paginated responses
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error description",
  "errors": [ ... ] // for validation errors
}
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## License

MIT License - see LICENSE file for details
