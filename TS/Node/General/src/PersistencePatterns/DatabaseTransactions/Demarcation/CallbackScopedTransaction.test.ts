import mysql from 'mysql2/promise';
import { createTestSchema } from '../../../testing/Database/testSchema';
import { ProgrammaticDemarcation } from './ProgrammaticDemarcation';
import { CallbackScopedTransaction } from './CallbackScopedTransaction';
import { rejectSpecificQuery } from '../../../testing/Database/mysql-utils';

let testSchema: Awaited<ReturnType<typeof createTestSchema>>;
let connection: mysql.Connection;
let pool: mysql.Pool;

beforeAll(async () => {
  testSchema = await createTestSchema();
  connection = await testSchema.connect();
  pool = testSchema.createPool();

  await connection.query(`
    CREATE TABLE users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100)
    );
  `);

  await connection.query(`
    CREATE TABLE user_audit (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT,
      new_name VARCHAR(100)
    );
  `);
}, 30000);

beforeEach(async () => {
  await connection.query(`
    TRUNCATE TABLE users;
    INSERT INTO users (id, name) VALUES (1, 'Alice'), (2, 'Bob');
  `);
});

afterEach(async () => {
  jest.resetAllMocks();
  await connection.rollback();
  await connection.query(`TRUNCATE TABLE users;`);
  await connection.query(`TRUNCATE TABLE user_audit;`);
});

afterAll(async () => {
  await testSchema.drop();
});

describe('DB Transactions - CallbackScopedTransaction', () => {
  let callbackScopedTransaction: CallbackScopedTransaction;

  beforeAll(async () => {
    callbackScopedTransaction = new CallbackScopedTransaction(pool);
  });

  it('should update user name', async () => {
    await callbackScopedTransaction.updateUser(1, 'Charlie');

    expectUserToBe(connection, 1, 'Charlie');
  });

  it('should rollback changes on error', async () => {
    const getConnection = pool.getConnection.bind(pool);
    jest.spyOn(pool, 'getConnection').mockImplementation(async () => {
      const conn = await getConnection();
      rejectSpecificQuery(conn, 'INSERT INTO user_audit');
      return conn;
    });

    await callbackScopedTransaction.updateUser(999, 'Charlie');

    expectUserToBe(connection, 1, 'Alice');
  });
});

const expectUserToBe = async (connection: mysql.Connection, id: number, expectedName: string) => {
  const [rows] = await connection.execute(`
    SELECT * FROM users WHERE id = ?;
  `, [id]);

  expect(rows).toEqual([{ id, name: expectedName }]);
}