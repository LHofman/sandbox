import { DataTypes, Model, type Sequelize } from 'sequelize';
import { User } from './UserModel';

export class UserAudit extends Model {
  static initialize(sequelize: Sequelize) {
    UserAudit.init(
      {
        userId: {
          type: DataTypes.INTEGER,
          field: 'user_id',
          references: {
            model: User,
            key: 'id',
          },
          allowNull: false,
        },
        newName: {
          type: DataTypes.STRING,
          field: 'new_name',
          allowNull: false,
        }
      },
      {
        sequelize,
        modelName: 'UserAudit',
      },
    );
  }
}
