const IUserRepository = require('../domain/IUserRepository');
const User = require('../domain/User');
const prisma = require('../../../shared/database/prisma');

class PrismaUserRepository extends IUserRepository {
  constructor() {
    super();
    this.db = prisma;
  }

  _toEntity(dbUser) {
    if (!dbUser) return null;
    return new User({
      id: dbUser.id,
      email: dbUser.email,
      passwordHash: dbUser.passwordHash,
      firstName: dbUser.firstName,
      lastName: dbUser.lastName,
      createdAt: dbUser.createdAt,
      updatedAt: dbUser.updatedAt,
    });
  }

  async findById(id) {
    const user = await this.db.user.findUnique({
      where: { id },
    });
    return this._toEntity(user);
  }

  async findByEmail(email) {
    const user = await this.db.user.findUnique({
      where: { email },
    });
    return this._toEntity(user);
  }

  async create(userData, initialBalance) {
    // Perform user and wallet creation inside a transaction
    const dbUser = await this.db.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email: userData.email,
          passwordHash: userData.passwordHash,
          firstName: userData.firstName,
          lastName: userData.lastName,
        },
      });

      await tx.wallet.create({
        data: {
          userId: user.id,
          balance: initialBalance,
        },
      });

      return user;
    });

    return this._toEntity(dbUser);
  }
}

module.exports = PrismaUserRepository;
