import { connect } from './connection';
import { initializeAccountModel } from './Basics/Account';
import { initializeUserModel, User } from './Basics/User';

async function main() {
  const sequelize = await connect();

  initializeUserModel(sequelize);
  initializeAccountModel(sequelize);
}
