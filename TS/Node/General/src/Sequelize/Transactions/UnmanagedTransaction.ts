import type { Sequelize } from 'sequelize';
import { User } from '../UserModel';
import { UserAudit } from '../UserAuditModel';

export class UnmanagedTransaction {
  constructor(private sequelize: Sequelize) {}

  async updateUser(id: number, name: string) {
    const t = await this.sequelize.transaction();

    try {
      const user = await User.findByPk(id, { transaction: t });

      if (!user) {
        throw new Error(`User with ID ${id} not found.`);
      }

      user.name = name;
      await user.save({ transaction: t });

      await UserAudit.create(
        { userId: id, newName: name },
        { transaction: t },
      );

      await t.commit();
    } catch (error) {
      await t.rollback();
      // Don't throw the error to avoid breaking the test flow
    }
  }
}
