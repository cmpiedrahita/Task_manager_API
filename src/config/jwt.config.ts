import { registerAs } from '@nestjs/config';

/**
 * JWT configuration factory.
 * Reads secret and expiration from environment variables.
 */
export default registerAs('jwt', () => ({
  secret: process.env.JWT_SECRET || 'fallback_secret',
  expiresIn: process.env.JWT_EXPIRES_IN || '7d',
}));
