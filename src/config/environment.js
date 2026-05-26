const dotenv = require('dotenv');
const { z } = require('zod');

dotenv.config();

const envSchema = z.object({
  PORT: z.coerce.number().default(5000),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  DATABASE_URL: z.string({
    required_error: 'DATABASE_URL environment variable is required',
  }),
  JWT_SECRET: z.string({
    required_error: 'JWT_SECRET environment variable is required',
  }),
  JWT_EXPIRES_IN: z.string().default('24h'),
  INITIAL_WALLET_BALANCE: z.coerce.number().default(1000000),
  STOCK_PROVIDER: z.enum(['mock', 'yahoo']).default('yahoo'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment variables:', parsed.error.format());
  process.exit(1);
}

module.exports = parsed.data;
