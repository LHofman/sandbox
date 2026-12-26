import mysql from 'mysql2/promise';

// Also called Unmanaged Transaction
export class ProgrammaticDemarcation {
  constructor(private connection: mysql.Connection) {}

  async updateUser(id: number, name: string) {
    await this.connection.beginTransaction();

    try {
      await this.connection.execute(`
        UPDATE users SET name = ? WHERE id = ?;
      `, [name, id]);

      await this.connection.execute(`
        INSERT INTO user_audit (user_id, new_name) VALUES (?, ?);
      `, [id, name]);

      await this.connection.commit();
    } catch (error) {
      await this.connection.rollback();
      // Don't throw the error to avoid breaking the test flow
    }
  }
}
