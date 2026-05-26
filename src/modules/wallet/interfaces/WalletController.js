class WalletController {
  constructor({ getWalletUseCase, getTransactionsUseCase }) {
    this.getWalletUseCase = getWalletUseCase;
    this.getTransactionsUseCase = getTransactionsUseCase;
  }

  getBalance = async (req, res, next) => {
    try {
      const userId = req.user.id;
      const wallet = await this.getWalletUseCase.execute(userId);

      res.status(200).json({
        success: true,
        data: wallet,
      });
    } catch (error) {
      next(error);
    }
  };

  getTransactions = async (req, res, next) => {
    try {
      const userId = req.user.id;
      const transactions = await this.getTransactionsUseCase.execute(userId);

      res.status(200).json({
        success: true,
        data: { transactions },
      });
    } catch (error) {
      next(error);
    }
  };
}

module.exports = WalletController;
