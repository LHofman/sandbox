import { DataTypes, Model, type BelongsToManyAddAssociationMixin, type BelongsToManyAddAssociationsMixin, type BelongsToManyCountAssociationsMixin, type BelongsToManyCreateAssociationMixin, type BelongsToManyGetAssociationsMixin, type BelongsToManyHasAssociationMixin, type BelongsToManyHasAssociationsMixin, type BelongsToManyRemoveAssociationMixin, type BelongsToManyRemoveAssociationsMixin, type BelongsToManySetAssociationsMixin, type HasManyGetAssociationsMixin, type HasOneGetAssociationMixin, type NonAttribute } from 'sequelize';

export class Profile extends Model {
  declare id?: number;
  declare name: string;

  declare accountId?: number;

  declare account?: NonAttribute<Account>;
  declare comments?: NonAttribute<Comment[]>;
  declare friends?: NonAttribute<Profile[]>;

  declare getAccount: HasOneGetAssociationMixin<Account>;
  declare getComments: HasManyGetAssociationsMixin<Comment>;
  declare getFriends: BelongsToManyGetAssociationsMixin<Profile>;
  declare setFriends: BelongsToManySetAssociationsMixin<Profile, number>;
  declare addFriend: BelongsToManyAddAssociationMixin<Profile, number>;
  declare addFriends: BelongsToManyAddAssociationsMixin<Profile, number>;
  declare removeFriend: BelongsToManyRemoveAssociationMixin<Profile, number>;
  declare removeFriends: BelongsToManyRemoveAssociationsMixin<Profile, number>;
  declare hasFriend: BelongsToManyHasAssociationMixin<Profile, number>;
  declare hasFriends: BelongsToManyHasAssociationsMixin<Profile, number>;
  declare countFriends: BelongsToManyCountAssociationsMixin;
  declare createFriend: BelongsToManyCreateAssociationMixin<Profile>;
};

export function initializeProfileModel(sequelize: any) {
  Profile.init(
    {
      name: { type: DataTypes.STRING, allowNull: false }
    },
    {
      sequelize,
      modelName: 'profile',
    }
  );
}

export class Account extends Model {
  declare id?: number;
  declare email: string;
  declare profile?: NonAttribute<Profile>;
  declare getProfile: HasOneGetAssociationMixin<Profile>;
};

export function initializeAccountModel(sequelize: any) {
  Account.init(
    {
      email: { type: DataTypes.STRING, allowNull: false }
    },
    {
      sequelize,
      modelName: 'account',
    }
  );
}

export class Comment extends Model {
  declare content: string;
  declare profileId?: number;
  declare profile?: NonAttribute<Profile>;
  declare getProfile: HasOneGetAssociationMixin<Profile>;
};

export function initializeCommentModel(sequelize: any) {
  Comment.init(
    {
      content: { type: DataTypes.STRING, allowNull: false }
    },
    {
      sequelize,
      modelName: 'comment',
    }
  );
}
