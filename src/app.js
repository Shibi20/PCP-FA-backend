import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import authRoutes from './routes/authRoutes.js';
import healthRoutes from './routes/healthRoutes.js';
import placementRoutes from './routes/placementRoutes.js';
import syncRoutes from './routes/syncRoutes.js';
import errorHandler from './middleware/errorHandler.js';
import notFound from './middleware/notFound.js';
import requestLogger from './middleware/requestLogger.js';

dotenv.config();

const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL || '*', credentials: true }));
app.use(express.json());
app.use(requestLogger);

app.use('/api/auth', authRoutes);
app.use('/auth', authRoutes);
app.use('/api/sync', syncRoutes);
app.use('/sync', syncRoutes);
app.use('/api/placement', placementRoutes);
app.use('/api', placementRoutes);
app.use('/', placementRoutes);
app.use('/api/health', healthRoutes);
app.use('/health', healthRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
