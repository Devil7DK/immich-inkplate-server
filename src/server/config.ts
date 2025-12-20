import { configDotenv } from 'dotenv';
import { cleanEnv, num, str } from 'envalid';

configDotenv();

process.env.NODE_ENV = process.env.NODE_ENV || 'development';

export const config = cleanEnv(process.env, {
  NODE_ENV: str({
    choices: ['development', 'production', 'test'],
    default: 'development',
  }),
  PORT: num({ default: 3000 }),
  LOG_LEVEL: str({ default: 'info', devDefault: 'debug' }),
  DB_CONNECTION_STRING: str({
    default: 'sqlite:./db.sqlite',
    desc: 'The database connection string. SQLite & MySQL are supported.',
  }),
  DATABASE_NAME: str({
    default: './db.sqlite',
    desc: 'The database name for MikroORM SQLite connection.',
  }),
  ADMIN_EMAIL: str({
    default: 'admin@email.com',
    desc: 'The email for the admin user',
  }),
  ADMIN_PASSWORD: str({
    default: 'Admin@123',
    desc: 'The password for the admin user',
  }),
  JWT_SECRET: str({
    devDefault: 'JwtSecret@123',
  }),
  JWT_EXPIRES_IN: str({ default: '30d' }),
  IMMICH_SERVER_URL: str({ default: 'http://localhost:2283' }),
  IMMICH_API_KEY: str(),
  IMMICH_ALBUM_ID: str(),
  APP_STATE_PATH: str({ default: 'state.json' }),
  AUTHORIZED_DEVICE_IDS: str({ default: '' }),
  ALBUM_ORDER: str({ choices: ['asc', 'desc'], default: 'desc' }),
});
