import { DataTypes, Model } from 'sequelize';

class Account extends Model {};

export function initializeAccountModel(sequelize: any) {
  Account.init(
    {
      name: { type: DataTypes.STRING, allowNull: false }
    },
    {
      sequelize,
      modelName: 'account',
    }
  );
}
