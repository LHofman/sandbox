import mysql from 'mysql2/promise';
import { createTestSchema } from '../../../testing/Database/testSchema';
import { ProgrammaticDemarcation } from './ProgrammaticDemarcation';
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
  await otherConnection.rollback();
  await connection.query(`TRUNCATE TABLE users;`);
  await connection.query(`TRUNCATE TABLE user_audit;`);
});

afterAll(async () => {
  await testSchema.drop();
});

describe('DB Transactions - Programmatic Demarcation - General', () => {
  it('should not save changes when transaction is rolled back', async () => {
    await connection.beginTransaction();

    await connection.execute(`
      UPDATE users SET name = 'Charlie' WHERE id = 1;
    `);

    await connection.rollback();

    expectUserToBe(connection, 1, 'Alice');
  });

  it('should not save data before commit', async () => {
    await connection.beginTransaction();

    await connection.execute(`
      UPDATE users SET name = 'Charlie' WHERE id = 1;
    `);

    expectUserToBe(otherConnection, 1, 'Alice');
  });

  it('should fetch uncommitted changes within the same transaction', async () => {
    await connection.beginTransaction();

    await connection.execute(`
      UPDATE users SET name = 'Charlie' WHERE id = 1;
    `);

    expectUserToBe(connection, 1, 'Charlie');
  });

  it('should save changes when transaction is committed', async () => {
    await connection.beginTransaction();

    await connection.execute(`
      UPDATE users SET name = 'Charlie' WHERE id = 1;
    `);

    await connection.commit();

    expectUserToBe(otherConnection, 1, 'Charlie');
  });
});

describe('DB Transactions - ProgrammaticDemarcation - Class', () => {
  let programmaticDemarcation: ProgrammaticDemarcation;

  beforeAll(async () => {
    programmaticDemarcation = new ProgrammaticDemarcation(connection);
  });

  it('should update user name', async () => {
    await programmaticDemarcation.updateUser(1, 'Charlie');

    expectUserToBe(connection, 1, 'Charlie');
  });

  it('should rollback changes on error', async () => {
    rejectSpecificQuery(connection, 'INSERT INTO user_audit');

    await programmaticDemarcation.updateUser(1, 'Charlie');

    expectUserToBe(connection, 1, 'Alice');
  });
});

const expectUserToBe = async (connection: mysql.Connection, id: number, expectedName: string) => {
  const [rows] = await connection.execute(`
    SELECT * FROM users WHERE id = ?;
  `, [id]);

  expect(rows).toEqual([{ id, name: expectedName }]);
}