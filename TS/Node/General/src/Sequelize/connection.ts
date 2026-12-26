import { Sequelize } from 'sequelize';

const sequelize = new Sequelize('sqlite::memory:');

export async function connect() {
  try {
    await sequelize.authenticate();
    console.log('Connection has been established successfully.');
    return sequelize;
  } catch (error) {
    console.error('Unable to connect to the database:', error);
    throw error;
  }
}
