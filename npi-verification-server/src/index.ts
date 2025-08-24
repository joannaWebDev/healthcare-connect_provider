import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { VerificationController } from './controllers/verificationController';

dotenv.config();

const app = express();
const port = process.env.PORT || 3002;

// Configure CORS with allowed origins
const corsOptions = {
  origin: process.env.ALLOWED_ORIGINS?.split(',').map(origin => origin.trim()) || ['http://localhost:3001', 'http://localhost:3300'],
  credentials: true
};

// Middleware
app.use(helmet());
app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, _res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Initialize controller
const verificationController = new VerificationController();

// Routes
app.get('/health', verificationController.healthCheck.bind(verificationController));

// NPI verification routes
app.post('/api/verify', verificationController.verifyProvider.bind(verificationController));
app.get('/api/npi/:npiNumber', verificationController.searchByNPI.bind(verificationController));
app.get('/api/search', verificationController.searchByName.bind(verificationController));

// Error handling middleware
app.use((error: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Unhandled error:', error);
  res.status(500).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? error.message : undefined
  });
});

// 404 handler
app.use('*', (_req: express.Request, res: express.Response) => {
  res.status(404).json({
    error: 'Route not found'
  });
});

app.listen(port, () => {
  console.log(`🏥 NPI Verification Server running on port ${port}`);
  console.log(`📊 Health check available at http://localhost:${port}/health`);
  console.log(`🔍 NPI verification endpoint: POST http://localhost:${port}/api/verify`);
});