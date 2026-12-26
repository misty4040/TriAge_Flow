import 'dotenv/config';
import { connectDB, disconnectDB } from './config/db.js';
import { createApp } from './app.js';

const PORT = Number.parseInt(process.env.PORT || '5001', 10);
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/triageflow';

async function startServer() {
  try {
    await connectDB(MONGODB_URI);
    console.log(`Connected to MongoDB (${MONGODB_URI})`);

    const app = createApp();
    const server = app.listen(PORT, () => {
      console.log(`TriageFlow API listening on http://localhost:${PORT}`);
    });

    const shutdown = async (signal) => {
      console.log(`\nReceived ${signal}. Shutting down gracefully...`);
      server.close(async () => {
        await disconnectDB();
        process.exit(0);
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

startServer();
