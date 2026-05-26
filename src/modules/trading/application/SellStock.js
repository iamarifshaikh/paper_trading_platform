const { NotFoundError, InsufficientHoldingsError, BadRequestError } = require('../../../shared/errors/AppError');

class SellStock {
  constructor({ tradeRepository, stockProvider }) {
    this.tradeRepository = tradeRepository;
    this.stockProvider = stockProvider;
  }

  async execute({ userId, stockSymbol, quantity }) {
    if (quantity <= 0) {
      throw new BadRequestError('Quantity must be greater than zero');
    }

    // 1. Fetch live stock price
    const stock = await this.stockProvider.getStockDetails(stockSymbol);
    if (!stock) {
      throw new NotFoundError(`Stock with symbol ${stockSymbol} not found`, 'STOCK_NOT_FOUND');
    }

    const price = stock.price;
    const totalAmount = price * quantity;

    const holding = await this.tradeRepository.findHolding(userId, stockSymbol);
    if (!holding || holding.quantity < quantity) {
      const ownedQty = holding ? holding.quantity : 0;
      throw new InsufficientHoldingsError(
        `Insufficient shares. You tried to sell ${quantity} shares of ${stockSymbol.toUpperCase()} but only own ${ownedQty}.`
      );
    }

    try {
      const result = await this.tradeRepository.executeSellTrade({
        userId,
        stockSymbol: stock.symbol,
        quantity,
        price,
        totalAmount,
        currentHolding: holding,
      });

      return {
        trade: result.trade.toDTO(),
        holding: result.holding ? result.holding.toDTO() : null,
      };
    } catch (error) {
      if (error.message === 'INSUFFICIENT_HOLDINGS') {
        throw new InsufficientHoldingsError('Insufficient shares during transaction execution');
      }
      throw error;
    }
  }
}

module.exports = SellStock;
