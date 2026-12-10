import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { PostgreSqlContainer } from '@testcontainers/postgresql';

/**
 * Starts a disposable PostgreSQL container for the integration suite and
 * applies the on-disk migrations to it.
 *
 * The connection string is written to `process.env` before Vitest spawns the
 * workers, so both the Prisma CLI and the application under test point at the
 * container.
 */
export default async function setup(): Promise<() => Promise<void>> {

  if (process.env['DOCKER_HOST']?.includes('podman')) {
    process.env['TESTCONTAINERS_RYUK_DISABLED'] ??= 'true';
  }

  const container = await new PostgreSqlContainer('postgres:15-alpine').start();

  try {
    const databaseUrl = container.getConnectionUri();
    process.env['DATABASE_URL'] = databaseUrl;

    const prismaBin = path.resolve(
      process.cwd(),
      'node_modules',
      '.bin',
      'prisma',
    );

    execFileSync(prismaBin, ['migrate', 'deploy'], {
      env: { ...process.env, DATABASE_URL: databaseUrl },
      stdio: 'inherit',
    });
  } catch (error) {
    await container.stop();
    throw error;
  }

  return async () => {
    await container.stop();
  };
}
