import { DataTypes, Model, type CreationOptional, type Sequelize } from 'sequelize';

export class User extends Model {
  declare id: CreationOptional<number>;
  declare name: string;

  static initialize(sequelize: Sequelize) {
    User.init(
      {
        name: {
          type: DataTypes.STRING,
          allowNull: false,
        },
      },
      {
        sequelize,
        modelName: 'User',
      },
    );
  }
}
