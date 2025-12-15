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
  IMMICH_SERVER_URL: str({ default: 'http://localhost:2283' }),
  IMMICH_API_KEY: str(),
  IMMICH_ALBUM_ID: str(),
  APP_STATE_PATH: str({ default: 'state.json' }),
  AUTHORIZED_DEVICE_IDS: str({ default: '' }),
  ALBUM_ORDER: str({ choices: ['asc', 'desc'], default: 'desc' }),
});
