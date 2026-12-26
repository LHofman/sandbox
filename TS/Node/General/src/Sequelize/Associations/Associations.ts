import type { Sequelize } from 'sequelize';
import { Account, Comment, initializeAccountModel, initializeCommentModel, initializeProfileModel, Profile } from './Models';

export async function main(sequelize: Sequelize) {
  initializeAccountModel(sequelize);
  initializeProfileModel(sequelize);
  initializeCommentModel(sequelize);

  // One-to-one
  Account.hasOne(Profile);
  Profile.belongsTo(Account);

  // One-to-many
  Profile.hasMany(Comment);
  Comment.belongsTo(Profile);

  // Many-to-many
  Profile.belongsToMany(Profile, { through: 'ProfileFriends', as: 'friends', foreignKey: 'profileId', otherKey: 'friendId' });
}
