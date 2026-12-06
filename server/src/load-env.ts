import { config } from 'dotenv';
import { resolve } from 'path';

config({ path: resolve(__dirname, '../.env') });

for (const key of ['JWT_SECRET', 'CLIENT_BASE_URL']) {
  if (!process.env[key]) {
    throw new Error(`${key} is required`);
  }
}
