import { createDB } from 'mysql-memory-server';
import mysql, { ResultSetHeader } from 'mysql2/promise';

let db: any;
let connection: mysql.Connection;

beforeAll(async () => {
  db = await createDB();

  connection = await mysql.createConnection({
    host: '127.0.0.1',
    port: db.port,
    user: db.username,
    password: '',
    database: db.dbName,
    multipleStatements: true,
  });

  await connection.query(`
    CREATE TABLE users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      username VARCHAR(50) UNIQUE,
      age INT,
      job VARCHAR(50)
    );
  `);
}, 30000);

beforeEach(async () => {
  await connection.query(`
    INSERT INTO users (username, age, job) VALUES
      ('Alice', 30, 'Engineer'),
      ('Bob', 25, 'Designer'),
      ('Charlie', 28, NULL);
  `);
});

afterAll(async () => {
  await connection.end();
  await db.stop();
});

afterEach(async () => {
  await connection.query('TRUNCATE users');
});

describe('MySQL - Comparison Operators', () => {
  describe('not equal operator <>', () => {
    it('should return users not having a job, excluding NULLs', async () => {
      const [rows] = await connection.execute(`
        SELECT * FROM users WHERE job <> 'Engineer'
      `);

      expect(rows).toEqual([
        { id: 2, username: 'Bob', age: 25, job: 'Designer' },
      ]);
    });

    it('should return no users, when checking against NULL', async () => {
      const [rows] = await connection.execute(`
        SELECT * FROM users WHERE job <> NULL
      `);

      expect(rows).toEqual([]);
    });
  });

  describe('NULL-safe not equal operator <=>', () => {
    it('should return users not having a job, excluding NULLs', async () => {
      const [rows] = await connection.execute(`
        SELECT * FROM users WHERE job <=> 'Engineer'
      `);

      expect(rows).toEqual([
        { id: 1, username: 'Alice', age: 30, job: 'Engineer' },
      ]);
    });

    it('should return users having a job, when checking against null', async () => {
      const [rows] = await connection.execute(`
        SELECT * FROM users WHERE job <=> NULL
      `);

      expect(rows).toEqual([
        { id: 3, username: 'Charlie', age: 28, job: null },
      ]);
    });
  });
});