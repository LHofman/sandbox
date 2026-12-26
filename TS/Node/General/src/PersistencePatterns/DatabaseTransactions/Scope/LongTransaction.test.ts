import mysql from 'mysql2/promise';
import { createTestSchema } from '../../../testing/Database/testSchema';
import { LongTransaction } from './LongTransaction';
import { rejectSpecificQuery } from '../../../testing/Database/mysql-utils';

let testSchema: Awaited<ReturnType<typeof createTestSchema>>;
let connection: mysql.Connection;
let otherConnection: mysql.Connection;

beforeAll(async () => {
  testSchema = await createTestSchema();
  connection = await testSchema.connect();
  otherConnection = await testSchema.connect();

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
      old_name VARCHAR(100),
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
  jest.restoreAllMocks();
  await connection.rollback();
  await otherConnection.rollback();
  await connection.query(`TRUNCATE TABLE users;`);
  await connection.query(`TRUNCATE TABLE user_audit;`);
});

afterAll(async () => {
  await testSchema.drop();
});

describe('DB Transactions - LongTransaction', () => {
  let longTransaction: LongTransaction;
  let callbacks = [
    async () => Promise.resolve(),
    async () => Promise.resolve(),
  ];

  beforeAll(async () => {
    longTransaction = new LongTransaction(connection);
  });

  it('should update user name', async () => {
    await longTransaction.updateUser(1, 'Charlie', callbacks);

    expectUserToBe(connection, 1, 'Charlie');
  });

  it('should rollback changes on error', async () => {
    rejectSpecificQuery(connection, 'INSERT INTO user_audit');
    await longTransaction.updateUser(1, 'Charlie', callbacks);

    expectUserToBe(connection, 1, 'Alice');
  });
});

const expectUserToBe = async (connection: mysql.Connection, id: number, expectedName: string) => {
  const [rows] = await connection.execute(`
    SELECT * FROM users WHERE id = ?;
  `, [id]);

  expect(rows).toEqual([{ id, name: expectedName }]);
}