import { DataTypes, Model } from 'sequelize';

export class ParanoidModel extends Model {
  declare name: string;
};

export function initializeParanoidModelModel(sequelize: any) {
  ParanoidModel.init(
    {
      name: { type: DataTypes.STRING, allowNull: false }
    },
    {
      sequelize,
      paranoid: true,
      deletedAt: 'deleted_at',
      modelName: 'paranoid_model',
    }
  );
}
