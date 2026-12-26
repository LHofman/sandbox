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
      ('Bob', 25, 'Designer');
  `);
});

afterAll(async () => {
  await connection.end();
  await db.stop();
});

afterEach(async () => {
  await connection.query('TRUNCATE users');
});

describe('mysql - Upsert', () => {
  describe('Insert Ignore', () => {
    it('should insert a new user', async () => {
      const result = await connection.execute<ResultSetHeader>(`
        INSERT IGNORE INTO users (username, age) VALUES ('Charlie', 28)
      `);

      expect(result[0]?.insertId).toBe(3);
    });

    it('should ignore duplicate user', async () => {
      const result = await connection.execute<ResultSetHeader>(`
        INSERT IGNORE INTO users (username, age) VALUES ('Alice', 35)
      `);

      expect(result[0]?.affectedRows).toBe(0);

      const [rows] = await connection.query('SELECT * FROM users WHERE username = "Alice"');
      expect(rows).toMatchObject([{ id: 1, username: 'Alice', age: 30 }]);
    });

    it('should not reset other fields', async () => {
      const result = await connection.execute<ResultSetHeader>(`
        INSERT IGNORE INTO users (username, age) VALUES ('Alice', 35)
      `);

      expect(result[0]?.affectedRows).toBe(0);

      const [rows] = await connection.query('SELECT * FROM users WHERE username = "Alice"');
      expect(rows).toMatchObject([{ username: 'Alice', job: 'Engineer' }]);
    });
  });

  describe('On Duplicate Key Update', () => {
    it('should insert a new user', async () => {
      const result = await connection.execute<ResultSetHeader>(`
        INSERT INTO users (username, age) VALUES ('Charlie', 28)
        ON DUPLICATE KEY UPDATE age = VALUES(age)
      `);

      expect(result[0]?.insertId).toBe(3);
    });

    it('should update existing user', async () => {
      const result = await connection.execute<ResultSetHeader>(`
        INSERT INTO users (username, age) VALUES ('Alice', 35)
        ON DUPLICATE KEY UPDATE age = VALUES(age)
      `);

      expect(result[0]?.affectedRows).toBe(2); // 1 for insert attempt, 1 for update

      const [rows] = await connection.query('SELECT * FROM users WHERE username = "Alice"');
      expect(rows).toMatchObject([{ id: 1, username: 'Alice', age: 35 }]);
    });

    it('should not reset other fields', async () => {
      const result = await connection.execute<ResultSetHeader>(`
        INSERT INTO users (username, age) VALUES ('Alice', 35)
        ON DUPLICATE KEY UPDATE age = VALUES(age)
      `);

      expect(result[0]?.affectedRows).toBe(2); // 1 for insert attempt, 1 for update

      const [rows] = await connection.query('SELECT * FROM users WHERE username = "Alice"');
      expect(rows).toMatchObject([{ username: 'Alice', job: 'Engineer' }]);
    });
  });

  describe('Replace Into', () => {
    it('should insert a new user', async () => {
      const result = await connection.execute<ResultSetHeader>(`
        REPLACE INTO users (username, age) VALUES ('Charlie', 28)
      `);

      expect(result[0]?.insertId).toBe(3);
    });

    it('should replace existing user', async () => {
      const result = await connection.execute<ResultSetHeader>(`
        REPLACE INTO users (username, age) VALUES ('Alice', 35)
      `);

      expect(result[0]?.affectedRows).toBe(2); // 1 for delete, 1 for insert

      const [rows] = await connection.query('SELECT * FROM users WHERE username = "Alice"');
      expect(rows).toMatchObject([{ id: 3, username: 'Alice', age: 35 }]);
    });

    it('should reset other fields', async () => {
      const result = await connection.execute<ResultSetHeader>(`
        REPLACE INTO users (username, age) VALUES ('Alice', 35)
      `);

      expect(result[0]?.affectedRows).toBe(2); // 1 for delete, 1 for insert

      const [rows] = await connection.query('SELECT * FROM users WHERE username = "Alice"');
      expect(rows).toMatchObject([{ username: 'Alice', job: null }]);
    });
  });
});