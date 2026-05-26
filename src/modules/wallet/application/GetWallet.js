const { NotFoundError } = require('../../../shared/errors/AppError');

class GetWallet {
  constructor({ walletRepository }) {
    this.walletRepository = walletRepository;
  }

  async execute(userId) {
    const wallet = await this.walletRepository.findByUserId(userId);
    if (!wallet) {
      throw new NotFoundError('Wallet not found', 'WALLET_NOT_FOUND');
    }

    return wallet.toDTO();
  }
}

module.exports = GetWallet;
