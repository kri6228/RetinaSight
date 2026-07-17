import express, { Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';

import env from './config/env';
import apiRouter from './routes/index';
import notFoundMiddleware from './middleware/notFound.middleware';
import errorMiddleware from './middleware/error.middleware';

const app = express();

// ── Security ─────────────────────────────────────────────────────────────────
app.use(helmet());

// ── CORS ──────────────────────────────────────────────────────────────────────
const allowedOrigins = env.FRONTEND_URL.includes(',')
  ? env.FRONTEND_URL.split(',').map((url) => url.trim())
  : [env.FRONTEND_URL];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, or server-to-server)
      if (!origin) return callback(null, true);

      if (allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
        return callback(null, true);
      }

      // Allow Vercel preview deployments dynamically
      if (origin.endsWith('.vercel.app')) {
        return callback(null, true);
      }

      return callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  }),
);

// ── Body parsing ──────────────────────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Root endpoint ─────────────────────────────────────────────────────────────
app.get('/', (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to RetinaSight API',
  });
});

// ── Versioned API routes ──────────────────────────────────────────────────────
app.use('/api/v1', apiRouter);

// ── 404 catch-all ────────────────────────────────────────────────────────────
app.use(notFoundMiddleware);

// ── Global error handler ──────────────────────────────────────────────────────
app.use(errorMiddleware);

export default app;
