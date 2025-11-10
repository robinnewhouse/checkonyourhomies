import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { testConnection } from './utils/database';
import { initializeDatabase } from './utils/init-db';
import authRoutes from './routes/auth';
import { authenticateToken } from './middleware/auth';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(helmet()); // Security headers
app.use(cors()); // Enable CORS
app.use(express.json()); // Parse JSON bodies

// Basic health check route
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Check On Your Homies API is running!' });
});

// Root route
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to Check On Your Homies API',
    version: '1.0.0',
    docs: 'Coming soon...'
  });
});

// Authentication routes
app.use('/api/auth', authRoutes);

// Protected route example
app.get('/api/protected', authenticateToken, (req, res) => {
  res.json({
    message: 'This is a protected route',
    user: req.user
  });
});

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.listen(PORT, async () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📊 Health check available at http://localhost:${PORT}/api/health`);

  // Test database connection and initialize schema
  try {
    await testConnection();
    await initializeDatabase();
  } catch (error) {
    console.error('❌ Failed to connect to database. Please check your DATABASE_URL in .env');
  }
});
