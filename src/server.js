const app = require('./app');
const env = require('./config/environment');
const prisma = require('./shared/database/prisma');
const logger = require('./shared/logger');

const startServer = async () => {
  try {
    // 1. Verify database connection
    logger.info('Connecting to database...');
    await prisma.$connect();
    logger.info('Database connection established successfully.');

    // 2. Start HTTP server
    const server = app.listen(env.PORT, () => {
      logger.info(`Server is running on port ${env.PORT} in ${env.NODE_ENV} mode.`);
    });

    // 3. Graceful shutdown
    const shutdown = async (signal) => {
      logger.info(`${signal} received. Shutting down gracefully...`);
      server.close(async () => {
        logger.info('HTTP server closed.');
        await prisma.$disconnect();
        logger.info('Database connections closed.');
        process.exit(0);
      });

      // Force close after 10s
      setTimeout(() => {
        logger.error('Force shutdown initiated.');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));

  } catch (error) {
    logger.error(`Failed to start server: ${error.message}`);
    process.exit(1);
  }
};

startServer();
