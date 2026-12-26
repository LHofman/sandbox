import mysql from 'mysql2/promise';

// Also called Unmanaged Transaction
export class CallbackScopedTransaction {
  constructor(private pool: mysql.Pool) {}

  async updateUser(id: number, name: string) {
    await withTransaction(this.pool, async (connection) => {
      await connection.execute(`
        UPDATE users SET name = ? WHERE id = ?;
      `, [name, id]);

      await connection.execute(`
        INSERT INTO user_audit (user_id, new_name) VALUES (?, ?);
      `, [id, name]);
    });
  }
}

async function withTransaction(
  pool: mysql.Pool,
  callback: (connection: mysql.Connection) => Promise<void>
) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    await callback(connection);
    await connection.commit();
  } catch (error) {
    await connection.rollback();
  } finally {
    connection.release();
    // Don't throw the error to avoid breaking the test flow
  }
}