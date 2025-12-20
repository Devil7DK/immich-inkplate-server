import { MikroORM } from '@mikro-orm/sqlite';

import { config } from './config.js';
import * as entities from './entities/index.js';
import { logger } from './logger.js';
import { encryptPassword } from './utils/index.js';

export const initializeDatabase = async () => {
  const orm = await MikroORM.init({
    ensureDatabase: true,
    dbName: config.DATABASE_NAME,
    entities: Object.values(entities),
  });

  const em = orm.em.fork();

  await orm.schema.ensureDatabase();
  await orm.schema.updateSchema();

  try {
    logger.info('Checking for admin user...');
    const existingUser = await em.findOne(entities.User, {
      email: config.ADMIN_EMAIL,
    });

    if (existingUser) {
      logger.info(`Admin user already exists with ID: ${existingUser.id}`);
    } else {
      const user = await em.create(entities.User, {
        email: config.ADMIN_EMAIL,
        password: encryptPassword(config.ADMIN_PASSWORD),
      });

      await em.flush();

      logger.info(`Admin user created successfully with ID: ${user.id}`);
    }
  } catch (error) {
    logger.error('Error checking or creating admin user:', { error });
    return null;
  }

  return orm;
};
