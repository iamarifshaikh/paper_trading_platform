const { NotFoundError } = require('../../../shared/errors/AppError');

class GetTransactions {
  constructor({ walletRepository }) {
    this.walletRepository = walletRepository;
  }

  async execute(userId) {
    const wallet = await this.walletRepository.findByUserId(userId);
    if (!wallet) {
      throw new NotFoundError('Wallet not found', 'WALLET_NOT_FOUND');
    }

    const transactions = await this.walletRepository.findTransactionsByWalletId(wallet.id);
    return transactions.map((tx) => tx.toDTO());
  }
}

module.exports = GetTransactions;
