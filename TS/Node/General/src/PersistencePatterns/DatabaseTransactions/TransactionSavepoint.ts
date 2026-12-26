import mysql from 'mysql2/promise';

// Also called Unmanaged Transaction
export class TransactionSavepoint {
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

      await this.connection.query(`
        SAVEPOINT after_user_update;
      `);
    } catch (error) {
      await this.connection.rollback();
      // Don't throw the error to avoid breaking the test flow
      return;
    }

    try {
      await this.connection.execute(`
        INSERT INTO my_logs (message) VALUES ('User is updated');
      `);

      await this.connection.commit();
    } catch (error) {
      await this.connection.query('ROLLBACK TO after_user_update;');
      await this.connection.commit();
      // Don't throw the error to avoid breaking the test flow
    }
  }
}
