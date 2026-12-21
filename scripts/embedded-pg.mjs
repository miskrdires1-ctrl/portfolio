#!/usr/bin/env node
// Local PostgreSQL for development via embedded-postgres (no Docker needed).
// Data lives in .pgdata (gitignored). Default: port 54330, credentials postgres/postgres, database portfolio.
import EmbeddedPostgres from 'embedded-postgres';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.resolve(here, '..', '.pgdata');
const port = Number(process.env.EMBEDDED_PG_PORT ?? 54330);
const database = process.env.EMBEDDED_PG_DATABASE ?? 'portfolio';

const pg = new EmbeddedPostgres({
  databaseDir: dataDir,
  user: 'postgres',
  password: 'postgres',
  port,
  persistent: true,
  initdbFlags: ['--encoding=UTF8', '--locale=C'],
});

const fresh = !existsSync(path.join(dataDir, 'PG_VERSION'));
if (fresh) await pg.initialise();
await pg.start();
if (fresh) {
  await pg.createDatabase(database);
  console.log(`Created database "${database}"`);
}
console.log(`Portfolio PostgreSQL ready on postgresql://postgres:postgres@localhost:${port}/${database}`);
console.log('Press Ctrl+C to stop.');
const shutdown = async () => {
  try {
    await pg.stop();
  } finally {
    process.exit(0);
  }
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
await new Promise(() => {});
