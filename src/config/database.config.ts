import { registerAs } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';

/**
 * TypeORM database configuration factory.
 * Reads connection parameters from environment variables.
 */
export default registerAs(
  'database',
  (): TypeOrmModuleOptions => ({
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT, 10) || 5432,
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || 'task_manager',
    // Auto-load all entities registered via forFeature()
    autoLoadEntities: true,
    // Synchronize schema in development only — disable in production
    synchronize: process.env.NODE_ENV !== 'production',
  }),
);
