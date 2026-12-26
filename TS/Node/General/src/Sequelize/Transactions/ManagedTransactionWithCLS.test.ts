import cls from 'cls-hooked';
import { connectionOptions, createTestSchema } from '../../testing/Database/testSchema';
import { Sequelize } from 'sequelize';
import { User } from '../UserModel';
import { UserAudit } from '../UserAuditModel';
import { ManagedTransactionWithCLS } from './ManagedTransactionWithCLS';

const namespace = cls.createNamespace('my-namespace');
Sequelize.useCLS(namespace);

let testSchema: Awaited<ReturnType<typeof createTestSchema>>;
let sequelize: Sequelize;

beforeAll(async () => {
  testSchema = await createTestSchema();

  const { host, port, user, password } = connectionOptions(testSchema.schema);
  sequelize = new Sequelize(testSchema.schema, user as string, password as string, {
    host: '127.0.0.1',
    dialect: 'mysql',
    port: Number(process.env.TEST_MYSQL_PORT),
    logging: false,
  });

  User.initialize(sequelize);
  UserAudit.initialize(sequelize);
  await sequelize.sync();
}, 30000);

beforeEach(async () => {
  await User.bulkCreate([
    { id: 1, name: 'Alice' },
    { id: 2, name: 'Bob' },
  ]);
});

afterEach(async () => {
  await UserAudit.destroy({ where: {} });
  await User.destroy({ where: {} });
});

afterAll(async () => {
  jest.restoreAllMocks();
  await sequelize.close();
  await testSchema.drop();
});

describe('Sequelize - Transaction', () => {
  let managedTransactionWithCLS: ManagedTransactionWithCLS;

  beforeAll(async () => {
    managedTransactionWithCLS = new ManagedTransactionWithCLS(sequelize);
  });

  it('should update user name', async () => {
    await managedTransactionWithCLS.updateUser(1, 'Charlie');

    expectUserToBe(1, 'Charlie');
  });

  it('should rollback changes on error', async () => {
    jest.spyOn(UserAudit, 'create').mockRejectedValueOnce(new Error('Simulated error'));

    await managedTransactionWithCLS.updateUser(1, 'Charlie');

    expectUserToBe(1, 'Alice');
  });
});

const expectUserToBe = async (id: number, expectedName: string) => {
  const user = await User.findByPk(id);
  expect(user).not.toBeNull();
  expect(user!.name).toBe(expectedName);
}
