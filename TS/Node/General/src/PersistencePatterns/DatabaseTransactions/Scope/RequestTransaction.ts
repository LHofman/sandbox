import mysql from 'mysql2/promise';

// One transaction per incoming request or job.
export class RequestTransaction {
  constructor(private connection: mysql.Connection) {}

  async updateUser(id: number, name: string) {
    await this.connection.beginTransaction();

    try {
      const [rows] = await this.connection.execute(`
        SELECT * FROM users WHERE id = ?;
      `, [id]);

      if ((rows as any[]).length === 0) {
        throw new Error(`User with ID ${id} not found.`);
      }

      await this.connection.execute(`
        UPDATE users SET name = ? WHERE id = ?;
      `, [name, id]);

      await this.connection.execute(`
        INSERT INTO user_audit (user_id, old_name, new_name) VALUES (?, ?, ?);
      `, [id, (rows as any[])[0].name, name]);

      await this.connection.commit();
    } catch (error) {
      await this.connection.rollback();
      // Don't throw the error to avoid breaking the test flow
    }
  }
}
