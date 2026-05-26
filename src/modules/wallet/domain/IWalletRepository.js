/* eslint-disable no-unused-vars */
class IWalletRepository {
  async findByUserId(userId) {
    throw new Error('Method findByUserId() must be implemented');
  }

  async findTransactionsByWalletId(walletId) {
    throw new Error('Method findTransactionsByWalletId() must be implemented');
  }
}

module.exports = IWalletRepository;
