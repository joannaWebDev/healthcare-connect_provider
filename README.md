# HealthcareConnect - Clipboard Health Inspired Platform

## 🏥 Description

A full-stack healthcare workforce management platform inspired by Clipboard Health, built with **NestJS + React + TypeScript**. Healthcare professionals can find shifts, apply to positions, and manage their profiles while facilities can post shifts and manage their workforce.

## Demo
<img src="./docs/demo.gif" alt="HealthcareConnect Demo" width="600">

## 🚀 Current Status: **FULLY FUNCTIONAL** ✨

### ✅ **Completed Features:**

#### Backend API (NestJS + Prisma) - 100% Working
- **Healthcare Professional Management** - Complete profiles, skills, certifications
- **Facility Management** - Hospital/clinic profiles and management  
- **Shift Marketplace** - Post, browse, and apply to healthcare shifts
- **Authentication System** - JWT with httpOnly cookies, bcrypt password hashing
- **Advanced Search & Filtering** - By specialty, rate, urgency, location, date ranges
- **Application Management** - Complete shift application workflow
- **Database Seeding** - Pre-populated with realistic healthcare data

#### Frontend Client (React + TypeScript) - 100% Working
- **Modern UI Design** - Clipboard Health inspired interface
- **Authentication Flow** - Seamless login with protected routes
- **Dashboard** - Healthcare metrics, available shifts, profile status
- **Shift Browsing** - Beautiful shift cards with real-time filtering and search
- **Professional Profiles** - Complete profile management with skills & certifications
- **Responsive Design** - Works perfectly on desktop and mobile

#### Production-Ready Features - All Functional
- ✅ Error Handling & Comprehensive Logging
- ✅ Database Migrations & Realistic Data Seeding
- ✅ Route Guards & Role-based Authorization
- ✅ CORS Configuration & Security Headers
- ✅ Input Validation & Type Safety
- ✅ API Documentation (Swagger)
- ✅ Full TypeScript Implementation

## 🏗️ Architecture

```
healthcare-nest-prisma-rest-api-project/
├── server/                     # NestJS Backend API
│   ├── src/
│   ├── prisma/
│   └── package.json
└── client/                     # React Frontend
    ├── src/
    ├── public/
    └── package.json
```

## 🚀 Quick Start

### Prerequisites
- Node.js (v18+)
- PostgreSQL database
- npm or yarn

### 1. Clone and Install

```bash
# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install
```

### 2. Setup Environment

Create `server/.env`:
```bash
DATABASE_URL="your_postgresql_connection_string"
JWT_SIGNATURE="your_jwt_secret"
FRONTEND_URL="http://localhost:3001"
PORT=3300
```

### 3. Setup Database

```bash
cd server
npx prisma db push    # Create database tables
npm run seed          # Populate with healthcare data (users, facilities, shifts)
```

### 4. Start the Application

**Terminal 1 - Backend:**
```bash
cd server
npm run start:dev     # Runs on http://localhost:3300
```

**Terminal 2 - Frontend:**
```bash
cd client
npm start             # Runs on http://localhost:3001
```

## 🔐 Demo Login Credentials

Access the platform at **http://localhost:3001**

**Healthcare Professional Account:**
```
Email: sarah.johnson@hospital.com
Password: password123
Role: Healthcare Professional (Registered Nurse)
```

This demo account includes:
- ✅ Complete professional profile with 8 years experience
- ✅ 7 verified skills (Emergency Medicine, BLS/CPR, ICU Care, etc.)
- ✅ 4 professional certifications
- ✅ Access to 4+ available healthcare shifts
- ✅ Verified professional status

## 📍 Application URLs

- **Frontend App:** http://localhost:3001
- **Backend API:** http://localhost:3300
- **API Documentation:** http://localhost:3300/api
- **Database Studio:** `npx prisma studio` (from server/)

## 🎯 Key Features Showcase

### Dashboard (✨ Live Data)
- Healthcare professional metrics and statistics
- 4+ available shifts near you with urgency indicators
- Profile verification status (Sarah is verified!)
- Quick access to recent applications and earnings

### Shift Marketplace (✨ Real Shifts Available)
- Beautiful shift cards with real facility information
- Live filtering by location, specialty, hourly rate
- Urgent shift highlighting (Emergency Dept shifts marked urgent)
- One-click quick apply functionality
- Sample shifts include: RN positions ($45-52/hr), LPN roles ($28.50/hr), PT positions

### Professional Profiles (✨ Complete Data)
- Complete healthcare professional profiles with real experience
- Skills and certifications management (BLS, ACLS, CCRN, etc.)
- Verified status and professional ratings
- Work history and hourly rate settings ($45.50/hr for Sarah)

## 🔧 Development

### Backend (NestJS)
```bash
cd server

# Development with hot reload
npm run start:dev

# Run tests
npm run test
npm run test:e2e

# Database operations
npx prisma studio          # Database GUI
npx prisma migrate dev      # Create migrations
npx prisma db push          # Push schema changes
npx prisma generate         # Generate Prisma client
```

### Frontend (React)
```bash
cd client

# Development server
npm start

# Build for production
npm run build

# Run tests
npm test
```

## 🏥 Healthcare Data Models (Pre-Seeded with Realistic Data)

- **Users** - Authentication and basic user info (Sarah Johnson + sample users)
- **Healthcare Professionals** - Detailed professional profiles (RN, LPN, PT roles)
- **Facilities** - Hospitals, clinics, care facilities (St. Mary's, Sunrise Nursing, etc.)
- **Shifts** - Available work shifts with requirements (4+ shifts ready to browse)
- **Applications** - Shift application workflow
- **Skills & Certifications** - Professional qualifications (BLS, ACLS, Emergency Medicine, etc.)
- **Notifications** - Real-time updates and alerts (Kafka-based, optional)

## 🔐 Authentication & Security

- **httpOnly Cookies** - Secure JWT token storage
- **bcrypt Password Hashing** - Industry-standard password security
- **CORS Protection** - Configured for client-server communication
- **Route Guards** - Protected API endpoints
- **Input Validation** - Comprehensive data validation

Frontend authentication setup (using axios):
```javascript
// API client configured with credentials
withCredentials: true
```

## 📚 API Documentation

Visit http://localhost:3300/api for interactive Swagger documentation with all available endpoints:

- `/auth/*` - Authentication endpoints
- `/users/*` - User management
- `/healthcare-professionals/*` - Professional profiles
- `/facilities/*` - Healthcare facility management
- `/shifts/*` - Shift marketplace
- `/notifications/*` - Notification system

## 🚀 Deployment Ready

The application is structured for easy deployment:

- **Docker support** ready to be added
- **Environment-based configuration**
- **Separate frontend and backend** for flexible hosting
- **Database migrations** for smooth deployments
- **Production-optimized builds**

## 🎨 UI/UX Features

- **Clipboard Health inspired design**
- **Responsive layout** for all devices
- **Modern React with TypeScript**
- **Styled Components** for maintainable CSS
- **Loading states and error handling**
- **Professional healthcare theming**

## 📝 Future Enhancements

- [ ] Payment processing integration (Stripe/Square)
- [ ] Advanced shift scheduling & calendar view
- [ ] Mobile app (React Native)
- [ ] Email & SMS notifications via SendGrid/Twilio
- [ ] Advanced analytics dashboard with charts
- [ ] Multi-language support (i18n)
- [ ] Comprehensive unit and integration tests
- [ ] Docker containerization for easy deployment
- [ ] CI/CD pipeline setup (GitHub Actions)

## 📄 License

MIT Licensed—Feel free to use for your healthcare workforce projects!

---

**Built with ❤️ for the healthcare community**
