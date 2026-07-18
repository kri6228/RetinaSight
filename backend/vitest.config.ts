import { defineConfig } from 'vitest/config';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';

// Check if .env.test exists, otherwise load .env
const testEnvPath = path.resolve(__dirname, '.env.test');
const defaultEnvPath = path.resolve(__dirname, '.env');

if (fs.existsSync(testEnvPath)) {
  dotenv.config({ path: testEnvPath });
} else {
  dotenv.config({ path: defaultEnvPath });
}

export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
  },
});
