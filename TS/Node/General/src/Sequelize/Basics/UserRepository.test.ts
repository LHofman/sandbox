import { connectionOptions, createTestSchema } from '../../testing/Database/testSchema';
import { Sequelize } from 'sequelize';
import { initializeUserModel, User } from './User';
import { UserRepository, type UserValues } from './UserRepository';
import { initializeAccountModel } from './Account';
import { initializeParanoidModelModel, ParanoidModel } from './ParanoidModel';

let testSchema: Awaited<ReturnType<typeof createTestSchema>>;
let sequelize: Sequelize;
let userRepository: UserRepository;

beforeAll(async () => {
  testSchema = await createTestSchema();

  const { host, port, user, password } = connectionOptions(testSchema.schema);
  sequelize = new Sequelize(testSchema.schema, user as string, password as string, {
    host: '127.0.0.1',
    dialect: 'mysql',
    port: Number(process.env.TEST_MYSQL_PORT),
    logging: false,
  });

  initializeUserModel(sequelize);
  initializeAccountModel(sequelize);
  initializeParanoidModelModel(sequelize);

  try {
    await sequelize.sync();
  } catch (error) {
    console.error('Error syncing database:', error);
  }

  userRepository = new UserRepository(sequelize);
}, 30000);

beforeEach(async () => {
  await User.bulkCreate([
    { username: 'alice', firstName: 'Alice', lastName: 'Anderson' },
    { username: 'bob', firstName: 'Bob', lastName: 'Brown' },
  ]);
  await ParanoidModel.bulkCreate([
    { name: 'Paranoid 1' },
    { name: 'Paranoid 2' },
  ]);
});

afterEach(async () => {
  await User.destroy({ where: {} });
  await ParanoidModel.destroy({ where: {}, force: true });
});

afterAll(async () => {
  jest.restoreAllMocks();
  await sequelize.close();
  await testSchema.drop();
});

describe('Sequelize - Model', () => {
  describe('Writes', () => {
    describe('createUser', () => {
      it('should create a new user', async () => {
        await userRepository.createUser({ username: 'charlie' });

        const user = await User.findOne({ where: { username: 'charlie' } });
        expect(user).not.toBeNull();
        expect(user?.username).toBe('charlie');
      });

      it('should not create a user with missing required fields', async () => {
        await expect(userRepository.createUser({} as any)).rejects.toThrow();
      });

      it('should not create a user with duplicate username', async () => {
        await expect(userRepository.createUser({ username: 'alice' })).rejects.toThrow();
      });

      it('should create a user with optional fields', async () => {
        await userRepository.createUser({ username: 'dave', firstName: 'Dave', lastName: 'Smith' });

        const user = await User.findOne({ where: { username: 'dave' } });
        expect(user).not.toBeNull();
        expect(user?.firstName).toBe('Dave');
        expect(user?.lastName).toBe('Smith');
      });

      it('should not set fields that are not specified in the fields option', async () => {
        await userRepository.createUser({ username: 'eve', isAdmin: true } as UserValues);

        const user = await User.findOne({ where: { username: 'eve' } });
        expect(user).not.toBeNull();
        expect(user?.isAdmin).toBe(false);
      });
    });

    describe('updateUser', () => {
      it('should update an existing user', async () => {
        await userRepository.updateUser('alice', 'Alice', 'Johnson');

        const user = await User.findOne({ where: { username: 'alice' } });
        expect(user).not.toBeNull();
        expect(user?.firstName).toBe('Alice');
        expect(user?.lastName).toBe('Johnson');
      });
    });

    describe('increaseUserAge', () => {
      it('should increase the age of an existing user', async () => {
        await User.create({ username: 'charlie', age: 3 });

        await userRepository.increaseUserAge('charlie', 2);

        const updatedUser = await User.findOne({ where: { username: 'charlie' } });
        expect(updatedUser?.age).toBe(5);
      });
    });
  });

  describe('Reads', () => {
    describe('getAllUsers', () => {
      it('should retrieve all users', async () => {
        const users = await userRepository.getAllUsers();
        expect(users.length).toBe(2);
        expect(users.map(u => u.username)).toEqual(expect.arrayContaining(['alice', 'bob']));
      });
    });

    describe('getUserById', () => {
      it('should retrieve a user by ID', async () => {
        const alice = await User.findOne({ where: { username: 'alice' } });
        const user = await userRepository.getUserById(alice!.id!);
        expect(user).not.toBeNull();
        expect(user?.username).toBe('alice');
      });

      it('should return null for a non-existing user ID', async () => {
        const user = await userRepository.getUserById(9999);
        expect(user).toBeNull();
      });
    });

    describe('getUserByUsername', () => {
      it('should retrieve a user by username', async () => {
        const user = await userRepository.getUserByUsername('alice');
        expect(user).not.toBeNull();
        expect(user?.username).toBe('alice');
      });

      it('should return null for a non-existing username', async () => {
        const user = await userRepository.getUserByUsername('nonexistent');
        expect(user).toBeNull();
      });
    });

    describe('getOrCreateUser', () => {
      it('should retrieve an existing user', async () => {
        const { user, created } = await userRepository.getOrCreateUser('alice');
        expect(created).toBe(false);
        expect(user.username).toBe('alice');
      });

      it('should create a new user if not existing', async () => {
        const { user, created } = await userRepository.getOrCreateUser('charlie');
        expect(created).toBe(true);
        expect(user.username).toBe('charlie');

        const foundUser = await User.findOne({ where: { username: 'charlie' } });
        expect(foundUser).not.toBeNull();
      });
    });

    describe('findAndCountAll', () => {
      it('should find and count all users matching the search term', async () => {
        await userRepository.updateUser('bob', 'Bob', 'Anderson');

        const result = await userRepository.findAndCountAll('a', 1, 0);

        expect(result.count).toBe(2);
        expect(result.rows.length).toBe(1);
        expect(result.rows[0]?.username).toBe('alice');
      });
    });

    describe('getAllEmails', () => {
      it('should retrieve all emails with renamed backupEmail', async () => {
        const alice = await User.findOne({ where: { username: 'alice' } });
        alice?.set({ email: 'alice@example.com', backupEmail: 'alice.backup@example.com' });
        await alice?.save();
        const bob = await User.findOne({ where: { username: 'bob' } });
        bob?.set({ email: 'bob@example.com', backupEmail: 'bob.backup@example.com' });
        await bob?.save();

        const emails = await userRepository.getAllEmails();
        expect(emails.length).toBe(2);
        const emailObjects = emails.map(e => e.toJSON());
        expect(emailObjects).toEqual(expect.arrayContaining([
          { email: 'alice@example.com', secondaryEmail: 'alice.backup@example.com' },
          { email: 'bob@example.com', secondaryEmail: 'bob.backup@example.com' },
        ]));
      });
    });

    describe('getAdmins', () => {
      it('should retrieve all admin users', async () => {
        const alice = await User.findOne({ where: { username: 'alice' } });
        alice?.set({ isAdmin: true });
        await alice?.save();

        const admins = await userRepository.getAdmins();
        expect(admins.length).toBe(1);
        expect(admins[0]?.username).toBe('alice');
      });
    });

    describe('getUsersOver18', () => {
      it('should retrieve all users over 18', async () => {
        const alice = await User.findOne({ where: { username: 'alice' } });
        alice?.set({ age: 20 });
        await alice?.save();
        const bob = await User.findOne({ where: { username: 'bob' } });
        bob?.set({ age: 17 });
        await bob?.save();

        const usersOver18 = await userRepository.getUsersOver18();
        expect(usersOver18.length).toBe(1);
        expect(usersOver18[0]?.username).toBe('alice');
      });

      it('should retrieve users over 18 based on dateOfBirth', async () => {
        const eighteenYearsAgo = new Date();
        eighteenYearsAgo.setFullYear(eighteenYearsAgo.getFullYear() - 18);
        
        const alice = await User.findOne({ where: { username: 'alice' } });
        alice?.set({ dateOfBirth: new Date(eighteenYearsAgo.getTime() - 24 * 60 * 60 * 1000) }); // Just over 18 years old
        await alice?.save();
        const bob = await User.findOne({ where: { username: 'bob' } });
        bob?.set({ dateOfBirth: new Date(eighteenYearsAgo.getTime() + 24 * 60 * 60 * 1000) }); // Just under 18 years old
        await bob?.save();

        const usersOver18 = await userRepository.getUsersOver18();
        expect(usersOver18.length).toBe(1);
        expect(usersOver18[0]?.username).toBe('alice');
      });
    });
  });

  describe('deleteUser', () => {
    it('should delete an existing user', async () => {
      await userRepository.deleteUser('alice');

      const user = await User.findOne({ where: { username: 'alice' } });
      expect(user).toBeNull();
    });
  });

  describe('Paranoid Model', () => {
    it('should soft delete an instance and not find it in normal queries', async () => {
      await userRepository.deleteParanoidInstance('Paranoid 1');

      const instance = await userRepository.getAllParanoidInstances();
      expect(instance.length).toBe(1);
      expect(instance[0]?.name).toBe('Paranoid 2');
    });

    it('should find soft deleted instances', async () => {
      await userRepository.deleteParanoidInstance('Paranoid 1');

      const allInstances = await userRepository.getAllParanoidInstancesIncludingDeleted();
      expect(allInstances.length).toBe(2);
      const names = allInstances.map(i => i.name);
      expect(names).toEqual(expect.arrayContaining(['Paranoid 1', 'Paranoid 2']));
    });

    it('should restore a soft deleted instance', async () => {
      await userRepository.deleteParanoidInstance('Paranoid 1');

      await userRepository.restoreParanoidInstance('Paranoid 1');

      const instance = await ParanoidModel.findOne({ where: { name: 'Paranoid 1' } });
      expect(instance).not.toBeNull();
    });

    it('should really delete an instance', async () => {
      await userRepository.reallyDeleteParanoidInstance('Paranoid 1');

      const instance = await ParanoidModel.findOne({ where: { name: 'Paranoid 1' }, paranoid: false });
      expect(instance).toBeNull();

      await userRepository.restoreParanoidInstance('Paranoid 1');
      const restoredInstance = await ParanoidModel.findOne({ where: { name: 'Paranoid 1' }, paranoid: false });
      expect(restoredInstance).toBeNull();
    });
  });
});