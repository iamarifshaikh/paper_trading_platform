
class ITradeRepository {
  async findHolding(userId, stockSymbol) {
    throw new Error('Method findHolding() must be implemented');
  }

  async findHoldingsByUser(userId) {
    throw new Error('Method findHoldingsByUser() must be implemented');
  }

  async executeBuyTrade({ userId, stockSymbol, quantity, price, totalAmount }) {
    throw new Error('Method executeBuyTrade() must be implemented');
  }

  async executeSellTrade({ userId, stockSymbol, quantity, price, totalAmount, currentHolding }) {
    throw new Error('Method executeSellTrade() must be implemented');
  }
}

module.exports = ITradeRepository;
