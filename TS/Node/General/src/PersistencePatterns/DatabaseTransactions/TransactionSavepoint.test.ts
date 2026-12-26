import mysql from 'mysql2/promise';
import { createTestSchema } from '../../testing/Database/testSchema';
import { TransactionSavepoint } from './TransactionSavepoint';
import { rejectSpecificQuery } from '../../testing/Database/mysql-utils';

let testSchema: Awaited<ReturnType<typeof createTestSchema>>;
let connection: mysql.Connection;

beforeAll(async () => {
  testSchema = await createTestSchema();
  connection = await testSchema.connect();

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

  await connection.query(`
    CREATE TABLE my_logs (
      id INT AUTO_INCREMENT PRIMARY KEY,
      message VARCHAR(100)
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
  jest.restoreAllMocks();
  await connection.rollback();
  await connection.query(`TRUNCATE TABLE users;`);
  await connection.query(`TRUNCATE TABLE user_audit;`);
  await connection.query(`TRUNCATE TABLE my_logs;`);
});

afterAll(async () => {
  jest.restoreAllMocks();
  await testSchema.drop();
});

describe('Transactions - Savepoints', () => {
  let transactionSavepoint: TransactionSavepoint;

  beforeAll(async () => {
    transactionSavepoint = new TransactionSavepoint(connection);
  });

  it('should save changes all changes without errors', async () => {
    await transactionSavepoint.updateUser(1, 'Charlie');

    await expectUserToBe(connection, 1, 'Charlie');

    const [auditRows] = await connection.execute(`
      SELECT * FROM user_audit WHERE user_id = 1;
    `);

    expect(auditRows).toEqual([{ id: 1, user_id: 1, new_name: 'Charlie' }]);

    const [logRows] = await connection.execute(`
      SELECT * FROM my_logs;
    `);

    expect(logRows).toEqual([{ id: 1, message: 'User is updated' }]);
  });

  it('should rollback changes on error during user update', async () => {
    rejectSpecificQuery(connection, 'INSERT INTO user_audit');

    await transactionSavepoint.updateUser(1, 'Charlie');

    await expectUserToBe(connection, 1, 'Alice');

    const [auditRows] = await connection.execute(`
      SELECT * FROM user_audit WHERE user_id = 1;
    `);

    expect(auditRows).toEqual([]);

    const [logRows] = await connection.execute(`SELECT * FROM my_logs;`);

    expect(logRows).toEqual([]);
  });

  it('should rollback to the savepoint on error during logging', async () => {
    rejectSpecificQuery(connection, 'INSERT INTO my_logs');

    await transactionSavepoint.updateUser(1, 'Charlie');

    await expectUserToBe(connection, 1, 'Charlie');

    const [auditRows] = await connection.execute(`
      SELECT * FROM user_audit WHERE user_id = 1;
    `);

    expect(auditRows).toEqual([{ id: 1, user_id: 1, new_name: 'Charlie' }]);

    const [logRows] = await connection.execute(`SELECT * FROM my_logs;`);

    expect(logRows).toEqual([]);
  });
});

const expectUserToBe = async (connection: mysql.Connection, id: number, expectedName: string) => {
  const [rows] = await connection.execute(`
    SELECT * FROM users WHERE id = ?;
  `, [id]);

  expect(rows).toEqual([{ id, name: expectedName }]);
}