import 'dotenv/config';
import { defineConfig, env } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  datasource: {
    // Use DIRECT_URL for migrations (direct connection, not pooled)
    // This is required because Supabase doesn't support migrations over pooled connections
    url: env('DIRECT_URL'),
  },
});