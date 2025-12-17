import { Sequelize } from 'sequelize';

import { config } from './config.js';
import { logger } from './logger.js';
import { encryptPassword } from './utils/index.js';

export const sequelize = new Sequelize(config.DB_CONNECTION_STRING);

export const initializeDatabase = async () => {
  try {
    await import('./models/index.js');
  } catch (error) {
    logger.error('Error importing models:', { error });
    return false;
  }

  try {
    await sequelize.authenticate();
    logger.info('Database connection has been established successfully.');
  } catch (error) {
    logger.error('Unable to connect to the database:', { error });
    return false;
  }

  try {
    await sequelize.sync({ alter: true });
    logger.info('Database synchronized successfully.');
  } catch (error) {
    logger.error('Error synchronizing the database:', { error });
    return false;
  }

  try {
    logger.info('Checking for admin user...');
    const { User } = await import('./models/User.js');

    const [adminUser, created] = await User.findOrCreate({
      where: { email: config.ADMIN_EMAIL },
      defaults: {
        email: config.ADMIN_EMAIL,
        password: encryptPassword(config.ADMIN_PASSWORD),
      },
      attributes: { exclude: ['password'] },
    });

    if (created) {
      logger.info(`Admin user created successfully with ID: ${adminUser.id}`);
    } else {
      logger.info(`Admin user already exists with ID: ${adminUser.id}`);
    }
  } catch (error) {
    logger.error('Error checking or creating admin user:', { error });
    return false;
  }

  return true;
};
