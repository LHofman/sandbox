import { createDB } from 'mysql-memory-server';

export default async function globalSetup() {
  const db = await createDB();

  (globalThis as any).__MYSQL_DB__ = db;

  process.env.TEST_MYSQL_PORT = String(db.port);
  process.env.TEST_MYSQL_USER = db.username;
}
