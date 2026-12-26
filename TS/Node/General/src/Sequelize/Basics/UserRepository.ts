import { Op, type Sequelize } from 'sequelize';
import { User } from './User';
import { ParanoidModel } from './ParanoidModel';

export interface UserValues {
  username: string;
  firstName?: string;
  lastName?: string;
}

export class UserRepository {
  constructor(private sequelize: Sequelize) {}

  async createUser(values: UserValues) {
    await User.create(
      values,
      {
        fields: ['username', 'firstName', 'lastName'],
      },
    );
  }

  async updateUser(username: string, firstName: string, lastName: string) {
    const user = await User.findOne({ where: { username } });
    if (!user) {
      throw new Error(`User with username ${username} not found`);
    }

    // user.firstName = firstName;
    // user.set({ firstName, lastName });
    // user.save();
    await user.update({ firstName, lastName });
    // await user.update(
    //   { firstName, lastName },
    //   { where: { username } }
    // );
  }

  async increaseUserAge(username: string, by: number) {
    const user = await User.findOne({ where: { username } });
    if (!user) {
      throw new Error(`User with username ${username} not found`);
    }

    await user.increment('age', { by });
    // await User.increment('age', { by, where: { username } });
  }

  async getAllUsers() {
    return await User.findAll();
  }

  async getUserById(id: number) {
    return await User.findByPk(id);
  }

  async getUserByUsername(username: string) {
    return await User.findOne({ where: { username } });
  }

  async getOrCreateUser(username: string) {
    const [user, created] = await User.findOrCreate({
      where: { username },
      defaults: { username: username, firstName: 'Default', lastName: 'User' },
    });
    return { user, created };
  }

  async findAndCountAll(term: string, limit: number, offset: number) {
    return await User.findAndCountAll({
      where: {
        [Op.or]: [
          { firstName: { [Op.like]: `%${term}%` } },
          { lastName: { [Op.like]: `%${term}%` } },
        ],
      },
      limit,
      offset,
    });
  }

  async getAllEmails() {
    return await User.findAll({
      attributes: ['email', ['backupEmail', 'secondaryEmail']], // Rename backupEmail to secondaryEmail in the result
    });
  }

  async getAdmins() {
    return await User.findAll({
      where: { isAdmin: true },
    });
  }

  async getUsersOver18() {
    const eighteenYearsAgo = new Date();
    eighteenYearsAgo.setFullYear(eighteenYearsAgo.getFullYear() - 18);
    return await User.findAll({
      where: {
        [Op.or]: [
          { age: { [Op.gte]: 18 } },
          { dateOfBirth: { [Op.lte]: eighteenYearsAgo } },
          // this.sequelize.where(this.sequelize.fn('char_length', this.sequelize.col('age')), 3),
        ],
        // age: {
        //   [Op.eq]: 1,
        //   [Op.ne]: 2,
        //   [Op.is]: null,
        //   [Op.col]: 'account.age',
        //   [Op.between]: [1, 10],
        //   [Op.notBetween]: [20, 30],
        //   [Op.in]: [1, 2, 3],
        //   [Op.like]: 'A%',
        //   [Op.startsWith]: 'A',
        //   [Op.substring]: 'A',
        //   [Op.iLike]: 'A%',
        //   [Op.regexp]: '^A',
        // }
        // age: [18, 10, 20],
      },
      // order: [
      //   ['age', 'DESC'],
      // ],
      // group: ['age'],
      // limit: 10,
      // offset: 0,
    });
  }

  async deleteUser(username: string) {
    const user = await User.findOne({ where: { username } });
    if (!user) {
      throw new Error(`User with username ${username} not found`);
    }

    await user.destroy();
    // await User.destroy({ where: { username } });
  }

  // async utilityFunctions() {
  //   await User.count({ where: {} });
  //   await User.max('age', { where: {} });
  //   await User.min('age', { where: {} });
  //   await User.sum('age', { where: {} });
  // }

  // async rawSelectQuery() {
  //   const result = await this.sequelize.query(
  //     'SELECT username, firstName, lastName FROM Users WHERE age > :age',
  //     {
  //       replacements: { age: 18 },
  //       type: QueryTypes.SELECT,
  //       model: User,
  //       mapToModel: true,
  //     }
  //   );
  //   return result;
  // }

  // async rawUpdateQuery() {
  //   const [affectedCount] = await this.sequelize.query(
  //     'UPDATE Users SET age = age + 1 WHERE DATE_PART(\'day\', dateOfBirth) = DATE_PART(\'day\', CURRENT_DATE) AND DATE_PART(\'month\', dateOfBirth) = DATE_PART(\'month\', CURRENT_DATE)',
  //     {
  //       type: QueryTypes.UPDATE,
  //     }
  //   );
  //   return affectedCount;
  // }

  async deleteParanoidInstance(name: string) {
    await ParanoidModel.destroy({
      where: { name },
    });
  }

  async restoreParanoidInstance(name: string) {
    await ParanoidModel.restore({
      where: { name },
    });
  }

  async reallyDeleteParanoidInstance(name: string) {
    await ParanoidModel.destroy({
      where: { name },
      force: true,
    });
  }

  async getAllParanoidInstances() {
    return await ParanoidModel.findAll();
  }

  async getAllParanoidInstancesIncludingDeleted() {
    return await ParanoidModel.findAll({ paranoid: false });
  }
}