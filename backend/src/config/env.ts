import dotenv from 'dotenv';
import path from 'path';

// Load .env from backend root
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const env = {
  NODE_ENV: process.env['NODE_ENV'] ?? 'development',
  PORT: parseInt(process.env['PORT'] ?? '5000', 10),
  FRONTEND_URL: process.env['FRONTEND_URL'] ?? 'http://localhost:5173',
} as const;

export type Env = typeof env;
export default env;
