import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import issueRoutes from './routes/issueRoutes.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

export function createApp({ clientOrigin } = {}) {
  const app = express();

  app.use(
    cors({
      origin: clientOrigin || process.env.CLIENT_ORIGIN || 'http://localhost:5173',
    })
  );
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (req, res) => {
    const dbReady = mongoose.connection.readyState === 1;
    res.status(dbReady ? 200 : 503).json({
      status: dbReady ? 'ok' : 'degraded',
      database: dbReady ? 'connected' : 'disconnected',
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/issues', issueRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
