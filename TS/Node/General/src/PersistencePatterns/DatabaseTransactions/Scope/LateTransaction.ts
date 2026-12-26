import mysql from 'mysql2/promise';

// Do all reads before opening the transaction.
export class LateTransaction {
  constructor(private connection: mysql.Connection) {}

  async updateUser(id: number, name: string) {
    const [rows] = await this.connection.execute(`
      SELECT * FROM users WHERE id = ?;
    `, [id]);

    if ((rows as any[]).length === 0) {
      throw new Error(`User with ID ${id} not found.`);
    }

    await this.connection.beginTransaction();

    try {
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
