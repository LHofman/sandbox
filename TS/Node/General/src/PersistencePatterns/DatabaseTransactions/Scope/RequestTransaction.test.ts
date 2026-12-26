import mysql from 'mysql2/promise';
import { createTestSchema } from '../../../testing/Database/testSchema';
import { RequestTransaction } from './RequestTransaction';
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
  await connection.rollback();
  await otherConnection.rollback();
  await connection.query(`TRUNCATE TABLE users;`);
  await connection.query(`TRUNCATE TABLE user_audit;`);
});

afterAll(async () => {
  jest.restoreAllMocks();
  await testSchema.drop();
});

describe('DB Transactions - RequestTransaction', () => {
  let requestTransaction: RequestTransaction;

  beforeAll(async () => {
    requestTransaction = new RequestTransaction(connection);
  });

  it('should update user name', async () => {
    await requestTransaction.updateUser(1, 'Charlie');

    expectUserToBe(connection, 1, 'Charlie');
  });

  it('should rollback changes on error', async () => {
    rejectSpecificQuery(connection, 'INSERT INTO user_audit');
    
    await requestTransaction.updateUser(1, 'Charlie');

    expectUserToBe(connection, 1, 'Alice');
  });
});

const expectUserToBe = async (connection: mysql.Connection, id: number, expectedName: string) => {
  const [rows] = await connection.execute(`
    SELECT * FROM users WHERE id = ?;
  `, [id]);

  expect(rows).toEqual([{ id, name: expectedName }]);
}