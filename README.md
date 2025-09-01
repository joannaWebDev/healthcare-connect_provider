# HealthcareConnect - Healthcare Workforce Management Platform

A full-stack healthcare workforce management platform built with **NestJS + React + TypeScript**. Healthcare professionals can find shifts, apply to positions, and manage their profiles while facilities can post shifts and manage their workforce.

## 🚀 Quick Start

### Prerequisites
- Node.js (v18+)
- PostgreSQL database (or Neon/Supabase)

### 1. Clone and Install Dependencies

```bash
# Backend
cd server
npm install

# Frontend  
cd ../client
npm install
```

### 2. Environment Setup

Create `server/.env`:
```env
# Database
DATABASE_URL="your_postgresql_connection_string"

# JWT Configuration
JWT_SIGNATURE="your_secure_random_string"
JWT_EXPIRES_IN=86400

# Server Configuration
PORT=3300
FRONTEND_URL="http://localhost:3000"
NODE_ENV="development"

# Security
BCRYPT_ROUNDS=10
```

### 3. Database Setup

```bash
cd server
npx prisma db push
```

### 4. Create Test User

```bash
curl -X POST http://localhost:3300/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "sarah.johnson@hospital.com",
    "password": "password123",
    "firstName": "Sarah",
    "lastName": "Johnson",
    "role": "HEALTHCARE_PROFESSIONAL"
  }'
```

### 5. Start Applications

**Terminal 1 - Backend:**
```bash
cd server
npm run start:dev     # Runs on http://localhost:3300
```

**Terminal 2 - Frontend:**
```bash
cd client
npm start             # Runs on http://localhost:3000
```

## 🔐 Demo Login

Access the application at **http://localhost:3000**

**Healthcare Professional Account:**
- **Email**: `sarah.johnson@hospital.com`
- **Password**: `password123`

## 📍 Application URLs

- **Frontend App**: http://localhost:3000
- **Backend API**: http://localhost:3300
- **API Documentation**: http://localhost:3300/api/v1 (when Swagger is enabled)
- **Database Studio**: `npx prisma studio` (from server/)

## 🏗️ Project Structure

```
healthcare-connect/
├── server/                           # NestJS Backend API
│   ├── src/
│   │   ├── modules/                 # Feature modules
│   │   ├── configs/                 # Configuration files
│   │   └── shared/                  # Shared utilities
│   ├── prisma/
│   │   ├── schema.prisma            # Database schema
│   │   └── seeds/                   # Database seed files
│   └── package.json
├── client/                           # React Frontend
│   ├── src/
│   │   ├── components/              # React components
│   │   ├── services/                # API services
│   │   └── pages/                   # Page components
│   ├── public/
│   └── package.json
└── npi-verification-server/          # Optional NPI Verification Service
    ├── src/
    │   ├── controllers/             # Verification controllers
    │   ├── services/                # NPI Registry integration
    │   └── types/                   # Type definitions
    └── package.json
```

## 🚀 Deployment Modes

### Basic Mode (Current Setup)
**What you need for basic functionality:**
- Main Server (port 3300) ✅
- Frontend (port 3000) ✅
- Database ✅

**Features available:**
- User authentication
- Manual profile creation
- Shift browsing and applications
- Basic platform functionality

### Full Verification Mode (Enhanced)
**Additional component:**
- NPI Verification Server (port 3002)

**Additional features:**
- Real-time NPI verification
- Automatic license validation
- Professional credential verification
- Auto-populated provider information

## 🔧 Development Commands

### Backend (NestJS)
```bash
cd server

# Development with hot reload
npm run start:dev

# Database operations
npx prisma studio          # Database GUI
npx prisma db push         # Push schema changes  
npx prisma generate        # Generate Prisma client

# Testing
npm run test
npm run test:e2e
```

### Frontend (React)
```bash
cd client

# Development server
npm start

# Build for production
npm run build

# Testing
npm test
```

### NPI Verification Server (Optional)
```bash
cd npi-verification-server

# Install dependencies
npm install

# Development server
npm run dev               # Runs on http://localhost:3002

# Build for production
npm run build
npm start
```

**To enable NPI verification:**
1. Start the NPI server (port 3002)
2. Healthcare professionals can use real NPI numbers during registration
3. The system will automatically verify credentials against the national registry

## 🗄️ Key Features

### Authentication & Security
- JWT tokens with httpOnly cookies
- bcrypt password hashing
- Role-based access control
- CORS protection

### Healthcare Professionals
- Complete professional profiles
- Skills and certifications management
- Shift browsing and applications
- Profile verification system

### Shift Marketplace
- Real-time shift posting and browsing
- Advanced filtering by specialty, rate, location
- Urgent shift highlighting
- Application management

### Facilities
- Hospital and clinic management
- Shift posting and workforce management
- Professional verification

## 🔧 Troubleshooting

### Common Issues

1. **Login fails**: Ensure backend is running on port 3300 and CORS is configured for your frontend port
2. **Database connection**: Verify DATABASE_URL in `.env` is correct
3. **Missing public directory**: Ensure `client/public/index.html` exists
4. **Port conflicts**: Check that ports 3000 (frontend) and 3300 (backend) are available

### Useful Commands

```bash
# Check what's running on ports
lsof -i :3000
lsof -i :3300

# Generate new JWT secret
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

## 📄 License

MIT Licensed — Feel free to use for your healthcare workforce projects!

---

**Built with ❤️ for the healthcare community**