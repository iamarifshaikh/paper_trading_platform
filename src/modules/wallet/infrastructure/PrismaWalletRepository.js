const IWalletRepository = require('../domain/IWalletRepository');
const Wallet = require('../domain/Wallet');
const Transaction = require('../domain/Transaction');
const prisma = require('../../../shared/database/prisma');

class PrismaWalletRepository extends IWalletRepository {
  constructor() {
    super();
    this.db = prisma;
  }

  _toWalletEntity(dbWallet) {
    if (!dbWallet) return null;
    return new Wallet({
      id: dbWallet.id,
      userId: dbWallet.userId,
      balance: dbWallet.balance,
      createdAt: dbWallet.createdAt,
      updatedAt: dbWallet.updatedAt,
    });
  }

  _toTransactionEntity(dbTx) {
    if (!dbTx) return null;
    return new Transaction({
      id: dbTx.id,
      walletId: dbTx.walletId,
      type: dbTx.type,
      amount: dbTx.amount,
      description: dbTx.description,
      createdAt: dbTx.createdAt,
    });
  }

  async findByUserId(userId) {
    const wallet = await this.db.wallet.findUnique({
      where: { userId },
    });
    return this._toWalletEntity(wallet);
  }

  async findTransactionsByWalletId(walletId) {
    const transactions = await this.db.transaction.findMany({
      where: { walletId },
      orderBy: { createdAt: 'desc' },
    });
    return transactions.map(this._toTransactionEntity);
  }
}

module.exports = PrismaWalletRepository;
