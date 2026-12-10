import 'dotenv/config';
import { defineConfig } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  datasource: {
    // `prisma generate` works without a database, so this stays optional for
    // commands that never connect. Database commands fail clearly when it is
    // missing.
    url: process.env['DATABASE_URL'] ?? '',
  },
});
