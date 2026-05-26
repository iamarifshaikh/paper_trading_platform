const { NotFoundError } = require('../../../shared/errors/AppError');

class GetStockDetails {
  constructor({ stockProvider }) {
    this.stockProvider = stockProvider;
  }

  async execute(symbol) {
    const stock = await this.stockProvider.getStockDetails(symbol);
    if (!stock) {
      throw new NotFoundError(`Stock with symbol ${symbol} not found`, 'STOCK_NOT_FOUND');
    }
    return stock.toDTO();
  }
}

module.exports = GetStockDetails;
