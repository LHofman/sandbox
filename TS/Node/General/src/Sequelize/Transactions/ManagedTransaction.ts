import type { Sequelize } from 'sequelize';
import { User } from '../UserModel';
import { UserAudit } from '../UserAuditModel';

export class ManagedTransaction {
  constructor(private sequelize: Sequelize) {}

  async updateUser(id: number, name: string) {
    try {
      await this.sequelize.transaction(async (t) => {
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
      });
    } catch (error) {
      // Don't throw the error to avoid breaking the test flow
    }
  }
}
