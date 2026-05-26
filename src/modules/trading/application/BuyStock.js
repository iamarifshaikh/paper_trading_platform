const { NotFoundError, InsufficientBalanceError, BadRequestError } = require('../../../shared/errors/AppError');

class BuyStock {
  constructor({ tradeRepository, walletRepository, stockProvider }) {
    this.tradeRepository = tradeRepository;
    this.walletRepository = walletRepository;
    this.stockProvider = stockProvider;
  }

  async execute({ userId, stockSymbol, quantity }) {
    if (quantity <= 0) {
      throw new BadRequestError('Quantity must be greater than zero');
    }

    const stock = await this.stockProvider.getStockDetails(stockSymbol);
    if (!stock) {
      throw new NotFoundError(`Stock with symbol ${stockSymbol} not found`, 'STOCK_NOT_FOUND');
    }

    const price = stock.price;
    const totalAmount = price * quantity;

    const wallet = await this.walletRepository.findByUserId(userId);
    if (!wallet) {
      throw new NotFoundError('Wallet not found', 'WALLET_NOT_FOUND');
    }

    if (wallet.balance < totalAmount) {
      throw new InsufficientBalanceError(
        `Insufficient funds. Required: ₹${totalAmount}, Available: ₹${wallet.balance}`
      );
    }

    try {
      const result = await this.tradeRepository.executeBuyTrade({
        userId,
        stockSymbol: stock.symbol,
        quantity,
        price,
        totalAmount,
      });

      return {
        trade: result.trade.toDTO(),
        holding: result.holding ? result.holding.toDTO() : null,
      };
    } catch (error) {
      if (error.message === 'INSUFFICIENT_FUNDS') {
        throw new InsufficientBalanceError('Insufficient funds during transaction execution');
      }
      throw error;
    }
  }
}

module.exports = BuyStock;
