import dotenv from 'dotenv';
import path from 'path';

// Load .env from backend root
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const nodeEnv = process.env['NODE_ENV'] ?? 'development';
const rawJwtSecret = process.env['JWT_SECRET'];
const jwtExpiresIn = process.env['JWT_EXPIRES_IN'] ?? '1h';

let jwtSecret = rawJwtSecret ?? '';

if (!rawJwtSecret) {
  if (nodeEnv === 'production') {
    throw new Error('JWT_SECRET environment variable is required in production.');
  }
  // Provide a safe fallback (at least 32 characters) for development and testing
  jwtSecret = 'dev-secret-placeholder-minimum-32-characters-long';
} else if (jwtSecret.length < 32) {
  throw new Error('JWT_SECRET must be at least 32 characters long.');
}

const env = {
  NODE_ENV: nodeEnv,
  PORT: parseInt(process.env['PORT'] ?? '5000', 10),
  FRONTEND_URL: process.env['FRONTEND_URL'] ?? 'http://localhost:5173',
  // DATABASE_URL is required in Phase 2+ — no default; Prisma will error if missing
  DATABASE_URL: process.env['DATABASE_URL'],
  JWT_SECRET: jwtSecret,
  JWT_EXPIRES_IN: jwtExpiresIn,
  ML_SERVICE_URL: process.env['ML_SERVICE_URL'] ?? 'http://localhost:8000',
  ML_PREDICTION_TIMEOUT: parseInt(process.env['ML_PREDICTION_TIMEOUT'] ?? '15000', 10),
  ML_MODEL_VERSION: process.env['ML_MODEL_VERSION'] ?? 'efficientnet_b0_best.pt',
} as const;

export type Env = typeof env;
export default env;

