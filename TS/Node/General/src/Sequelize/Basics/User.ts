import { DataTypes, Deferrable, Model, type InferAttributes, type InferCreationAttributes } from 'sequelize';

export class User extends Model<InferAttributes<User>, InferCreationAttributes<User>> {
  declare id?: number;
  declare uniqueId?: string;
  declare firstName?: string;
  declare lastName?: string;
  declare fullName?: string;
  declare username: string;
  declare createdOn?: Date;
  declare dateOfBirth?: Date;
  declare isAdmin?: boolean;
  declare age?: number;
  declare email?: string;
  declare backupEmail?: string;
  declare amount?: number;
  declare customName?: string;
  declare accountId?: number;
  declare password?: string;

  // getFullName(): string {
  //   return (this.firstName ?? '') + ' ' + (this.lastName ?? '');
  // }
};

export function initializeUserModel(sequelize: any) {
  User.init(
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      uniqueId: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, },
      firstName: {
        type: DataTypes.STRING,
        get() {
          const rawValue = this.getDataValue('firstName');
          return rawValue ? `${rawValue.split(' ').map((word: string) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ')}` : null;
        }
      },
      lastName: {
        type: DataTypes.STRING,
        get() {
          const rawValue = this.getDataValue('lastName');
          return rawValue ? `${rawValue.split(' ').map((word: string) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ')}` : null;
        }
      },
      fullName: {
        type: DataTypes.VIRTUAL,
        get() {
          return `${this.firstName ?? ''} ${this.lastName ?? ''}`.trim();
        },
        set(value: string) {
          throw new Error('Do not try to set the `fullName` value!');
        }
      },
      username: { type: DataTypes.STRING(25), allowNull: false, unique: true, },
      createdOn: { type: DataTypes.DATE, defaultValue: DataTypes.NOW, },
      dateOfBirth: DataTypes.DATEONLY,
      isAdmin: { type: DataTypes.BOOLEAN, defaultValue: false },
      age: DataTypes.INTEGER.UNSIGNED,
      email: { type: DataTypes.STRING, unique: 'emailIndex' },
      backupEmail: { type: DataTypes.STRING, unique: 'emailIndex' },
      // amount: { type: DataTypes.INTEGER, autoIncrement: true }, // Only one increment field is allowed per model
      customName: { type: DataTypes.STRING, field: 'custom_name' },
      accountId: {
        type: DataTypes.INTEGER,
        references: {
          model: 'accounts',
          key: 'id',
          deferrable: new Deferrable.INITIALLY_IMMEDIATE(), // Immediately check the foreign key constraints
          // deferrable: new Deferrable.INITIALLY_DEFERRED(), // Defer the foreign key constraint check until the end of the transaction
          // deferrable: new Deferrable.NOT(), // Do not defer the foreign key constraint check
        },
        comment: 'Foreign key to the accounts table',
      },
      password: {
        type: DataTypes.STRING,
        set(value: string) {
          this.setDataValue('password', `hashed_${value}`);
        },
        validate: {
          is: /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
          // is: ["^a$", 'i'],
          // not: ["^a$", 'i'],
          // isEmail: true,
          // isIP: true,
          // isAlphanumeric: true,
          // isFloat: true,
          // isUppercase: true,
          // notEmpty: true,
          // contains: 'admin',
          // len: [8, 100],
          // isUUID: 4,
          // isDate: true,
          // isAfter: '2020-01-01',
          // max: 100,
          // isCreditCard: true,
          // isEven(value) {
          //   if (value % 2 !== 0) {
          //     throw new Error('The value must be an even number');
          //   }
          // },
        },
      },
    },
    {
      sequelize,
      modelName: 'user',
      indexes: [
        {
          unique: true,
          fields: ['username'],
        },
      ],
      // freezeTableName: true, // Prevent Sequelize from pluralizing the table name
      // tableName: 'users', // Specify the table name explicitly
      // timestamps: false, // Disable automatic timestamp fields (createdAt, updatedAt)
        // Alternative: Customize the timestamp fields
        // timestamps: true,
        // createdAt: 'timestamp_created',
        // updatedAt: false,
      validate: {
        emailIsNotEqualToBackupEmail() {
          if (this.email && this.backupEmail && this.email === this.backupEmail) {
            throw new Error('Email and backup email cannot be the same');
          }
        }
      }
    },
  );

  // User.sync(); // Create the table if it doesn't exist
  // User.sync({ force: true }); // Force sync the model (drops and recreates the table)
  // User.sync({ alter: true }); // Sync the model and make necessary changes to the table

  // User.drop(); // Drop the table if it exists
}
