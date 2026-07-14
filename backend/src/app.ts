import express, { Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

import env from './config/env';
import apiRouter from './routes/index';
import notFoundMiddleware from './middleware/notFound.middleware';
import errorMiddleware from './middleware/error.middleware';

const app = express();

// ── Security ─────────────────────────────────────────────────────────────────
app.use(helmet());

// ── CORS ──────────────────────────────────────────────────────────────────────
app.use(
  cors({
    origin: env.FRONTEND_URL,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  }),
);

// ── Logging ───────────────────────────────────────────────────────────────────
const morganFormat = env.NODE_ENV === 'development' ? 'dev' : 'combined';
app.use(morgan(morganFormat));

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
