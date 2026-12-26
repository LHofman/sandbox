import { randomUUID } from 'crypto';
import mysql from 'mysql2/promise';

export const connectionOptions = (database?: string): mysql.ConnectionOptions => ({
  host: '127.0.0.1',
  port: Number(process.env.TEST_MYSQL_PORT),
  user: process.env.TEST_MYSQL_USER as string,
  password: '',
  multipleStatements: true,
  ...(database !== undefined && { database }),
});

export async function createTestSchema() {
  const schema = `test_${randomUUID().replace(/-/g, '')}`;

  const admin = await mysql.createConnection(connectionOptions());
  await admin.query(`CREATE DATABASE \`${schema}\``);

  const opened: mysql.Connection[] = [];
  const pools: mysql.Pool[] = [];

  return {
    schema,
    connect: async () => {
      const connection = await mysql.createConnection(connectionOptions(schema));
      opened.push(connection);
      return connection;
    },
    createPool: (options: mysql.PoolOptions = {}) => {
      const pool = mysql.createPool({
        ...connectionOptions(schema),
        connectionLimit: 5,
        ...options,
      });
      pools.push(pool);
      return pool;
    },
    drop: async () => {
      await Promise.all(pools.map((pool) => pool.end().catch(() => undefined)));
      await Promise.all(opened.map((connection) => connection.end().catch(() => undefined)));
      await admin.query(`DROP DATABASE \`${schema}\``);
      await admin.end();
    },
  };
}
