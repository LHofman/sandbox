import mysql from 'mysql2/promise';
import { createTestSchema } from '../../../testing/Database/testSchema';

let testSchema: Awaited<ReturnType<typeof createTestSchema>>;
let connection: mysql.Connection;
let otherConnection: mysql.Connection;

beforeAll(async () => {
  testSchema = await createTestSchema();
  connection = await testSchema.connect();
  otherConnection = await testSchema.connect();

  await connection.query('SET SESSION TRANSACTION ISOLATION LEVEL REPEATABLE READ');
  await otherConnection.query('SET SESSION TRANSACTION ISOLATION LEVEL REPEATABLE READ');

  await connection.query(`
    CREATE TABLE users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100),
      balance DECIMAL(10, 2) DEFAULT 100.00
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

describe('DB Transactions - Isolation levels - Repeatable Read', () => {
  it('does not allow dirty reads', async () => {
    await connection.beginTransaction();
    await connection.execute(`
      UPDATE users SET name = 'Charlie' WHERE id = 1;
    `);

    await expectUserToBe(otherConnection, 1, 'Alice');

    await connection.rollback();

    await expectUserToBe(otherConnection, 1, 'Alice');
  });

  // only sees data committed before the transaction began
  it('does not allow non-repeatable reads', async () => {
    await connection.beginTransaction();
    await expectUserToBe(connection, 1, 'Alice');

    await otherConnection.beginTransaction();
    await otherConnection.execute(`
      UPDATE users SET name = 'Charlie' WHERE id = 1;
    `);
    await otherConnection.commit();

    await expectUserToBe(connection, 1, 'Alice');
  });

  // Standardly repeatable reads do allow phantom reads, but it's not allowed in MySQL
  it('does not allow phantom reads', async () => {
    await connection.beginTransaction();
    const [initialRows] = await connection.execute(`
      SELECT * FROM users WHERE name LIKE 'A%';
    `);
    expect(initialRows).toEqual([{ id: 1, name: 'Alice', balance: "100.00" }]);

    await otherConnection.beginTransaction();
    await otherConnection.execute(`
      INSERT INTO users (name) VALUES ('Aaron');
    `);
    await otherConnection.commit();

    const [newRows] = await connection.execute(`
      SELECT * FROM users WHERE name LIKE 'A%';
    `);
    expect(newRows).toEqual([
      { id: 1, name: 'Alice', balance: "100.00" },
    ]);
  });

  it('allows serialization anomalies', async () => {
    await connection.beginTransaction();
    const [rows] = await connection.execute<mysql.RowDataPacket[]>(`
      SELECT * FROM users WHERE id = 1 AND balance > 80;
    `);

    await otherConnection.beginTransaction();
    const [otherRows] = await otherConnection.execute<mysql.RowDataPacket[]>(`
      SELECT * FROM users WHERE id = 1 AND balance > 50;
    `);

    if (rows.length > 0) {
      await connection.execute(`
        UPDATE users SET balance = balance - 80 WHERE id = 1;
      `);
      await connection.commit();
    }

    if (otherRows.length > 0) {
      await otherConnection.execute(`
        UPDATE users SET balance = balance - 50 WHERE id = 1;
      `);
      await otherConnection.commit();
    }

    const [finalRows] = await connection.execute(`
      SELECT * FROM users WHERE id = 1;
    `);
    expect(finalRows).toEqual([{ id: 1, name: 'Alice', balance: "-30.00" }]);
  });
});

const expectUserToBe = async (connection: mysql.Connection, id: number, expectedName: string) => {
  const [rows] = await connection.execute(`
    SELECT * FROM users WHERE id = ?;
  `, [id]);

  expect(rows).toEqual([{ id, name: expectedName, balance: "100.00" }]);
}