import { connectionOptions, createTestSchema } from '../../testing/Database/testSchema';
import { Sequelize } from 'sequelize';
import { main } from './Associations';
import { Account, Comment, Profile } from './Models';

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

  await main(sequelize);

  try {
    await sequelize.sync();
  } catch (error) {
    console.error('Error syncing database:', error);
  }
}, 30000);

beforeEach(async () => {
  await Account.bulkCreate([ { email: 'alice@example.com' }, { email: 'bob@example.com' } ]);
  await Profile.bulkCreate([ { accountId: 1, name: 'Alice' }, { accountId: 2, name: 'Bob' }]);
  await Comment.bulkCreate([
    { profileId: 1, content: 'Alice comment 1' },
    { profileId: 1, content: 'Alice comment 2' },
    { profileId: 2, content: 'Bob comment 1' },
  ]);
  await Profile.findByPk(1)?.then(profile => profile?.addFriend(2));
});

afterEach(async () => {
  // Cannot truncate in MySQL with foreign key constraints, so we drop and recreate the tables instead
  await sequelize.sync({ force: true });
});

afterAll(async () => {
  jest.restoreAllMocks();
  await sequelize.close();
  await testSchema.drop();
});

describe('Sequelize - Associations', () => {
  describe('Reads', () => {
    describe('Lazy Loading', () => {
      describe('One-to-One', () => {
        it('should read associated Profile for Account', async () => {
          const account = await Account.findByPk(1);
          expect(account).toBeDefined();
          expect(account).not.toBeNull();
          const profile = await account?.getProfile();
          expect(profile).toBeDefined();
          expect(profile?.name).toBe('Alice');
        });

        it('should read associated Account for Profile', async () => {
          const profile = await Profile.findByPk(1);
          expect(profile).toBeDefined();
          expect(profile).not.toBeNull();
          const account = await profile?.getAccount();
          expect(account).toBeDefined();
          expect(account?.email).toBe('alice@example.com');
        });
      });

      describe('One-to-Many', () => {
        it('should read associated Comments for Profile', async () => {
          const profile = await Profile.findByPk(1);
          expect(profile).toBeDefined();
          expect(profile).not.toBeNull();
          const comments = await profile?.getComments();
          expect(comments).toBeDefined();
          expect(comments?.length).toBe(2);
          expect(comments?.[0]?.content).toBe('Alice comment 1');
          expect(comments?.[1]?.content).toBe('Alice comment 2');
        });

        it('should read associated Profile for Comment', async () => {
          const comment = await Comment.findByPk(1);
          expect(comment).toBeDefined();
          expect(comment).not.toBeNull();
          const profile = await comment?.getProfile();
          expect(profile).toBeDefined();
          expect(profile?.name).toBe('Alice');
        });
      });

      describe('Many-to-Many', () => {
        it('should read associated friends for Profile', async () => {
          const profile1 = await Profile.findByPk(1);
          
          const friends = await profile1?.getFriends();
          expect(friends).toBeDefined();
          expect(friends?.length).toBe(1);
          expect(friends?.[0]?.name).toBe('Bob');
        });

        it('should check if Profile has a specific friend by id', async () => {
          const profile1 = await Profile.findByPk(1);

          const hasFriend = await profile1?.hasFriend(2);
          expect(hasFriend).toBe(true);
        });

        it('should check if Profile has specific friends by entity', async () => {
          const profile1 = await Profile.findByPk(1);
          const profile2 = await Profile.findByPk(2);

          const hasFriends = await profile1?.hasFriends([profile2!]);
          expect(hasFriends).toBe(true);
        });

        it('should check if Profile has specific friends by ids', async () => {
          const profile1 = await Profile.findByPk(1);

          const hasFriends = await profile1?.hasFriends([2]);
          expect(hasFriends).toBe(true);
        });

        it('should count the number of friends for a Profile', async () => {
          const profile1 = await Profile.findByPk(1);

          const count = await profile1?.countFriends();
          expect(count).toBe(1);
        });
      });
    });

    describe('Eager Loading', () => {
      describe('One-to-One', () => {
        it('should read associated Profile for Account', async () => {
          const account = await Account.findByPk(1, { include: Profile });
          expect(account).toBeDefined();
          expect(account).not.toBeNull();
          expect(account?.profile).toBeDefined();
          expect(account?.profile?.name).toBe('Alice');
        });

        it('should read associated Account for Profile', async () => {
          const profile = await Profile.findByPk(1, { include: Account });
          expect(profile).toBeDefined();
          expect(profile).not.toBeNull();
          expect(profile?.account).toBeDefined();
          expect(profile?.account?.email).toBe('alice@example.com');
        });
      });

      describe('One-to-Many', () => {
        it('should read associated Comments for Profile', async () => {
          const profile = await Profile.findByPk(1, { include: Comment });
          expect(profile).toBeDefined();
          expect(profile).not.toBeNull();
          expect(profile?.comments).toBeDefined();
          expect(profile?.comments?.length).toBe(2);
          expect(profile?.comments?.[0]?.content).toBe('Alice comment 1');
          expect(profile?.comments?.[1]?.content).toBe('Alice comment 2');
        });

        it('should read associated Profile for Comment', async () => {
          const comment = await Comment.findByPk(1, { include: Profile });
          expect(comment).toBeDefined();
          expect(comment).not.toBeNull();
          expect(comment?.profile).toBeDefined();
          expect(comment?.profile?.name).toBe('Alice');
        });
      });

      describe('Many-to-Many', () => {
        it('should read associated friends for Profile', async () => {
          const profile1 = await Profile.findByPk(1, { include: { model: Profile, as: 'friends' } });
          expect(profile1).toBeDefined();
          expect(profile1).not.toBeNull();
          expect(profile1?.friends).toBeDefined();
          expect(profile1?.friends?.length).toBe(1);
          expect(profile1?.friends?.[0]?.name).toBe('Bob');
        });
      });
    });
  });

  describe('Writes', () => {
    describe('One-to-One', () => {
      it('should create a Profile for an Account', async () => {
        const account = await Account.create({ email: 'alice@example.com' });
        const profile = await Profile.create({ name: 'Alice', accountId: account.id });
        expect(profile).toBeDefined();
        expect(profile).not.toBeNull();
        expect(profile?.name).toBe('Alice');
        expect(profile?.accountId).toBe(account.id);
      });
    });

    describe('One-to-Many', () => {
      it('should create a Comment for a Profile', async () => {
        const profile = await Profile.create({ name: 'Alice' });
        const comment = await Comment.create({ content: 'Alice comment 1', profileId: profile.id });
        expect(comment).toBeDefined();
        expect(comment).not.toBeNull();
        expect(comment?.content).toBe('Alice comment 1');
        expect(comment?.profileId).toBe(profile.id);
      });
    });

    describe('Many-to-Many', () => {
      it('should add a friend to a Profile', async () => {
        const profile1 = await Profile.create({ name: 'Alice' });
        const profile2 = await Profile.create({ name: 'Bob' });
        await profile1.addFriend(profile2);
        const friends = await profile1.getFriends();
        expect(friends).toBeDefined();
        expect(friends?.length).toBe(1);
        expect(friends?.[0]?.name).toBe('Bob');
      });
    });
  });
});