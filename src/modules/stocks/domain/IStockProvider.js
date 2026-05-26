
class IStockProvider {
  async getStockList(symbols) {
    throw new Error('Method getStockList(symbols) must be implemented');
  }

  async getStockDetails(symbol) {
    throw new Error('Method getStockDetails(symbol) must be implemented');
  }

  async searchStocks(query) {
    throw new Error('Method searchStocks(query) must be implemented');
  }
}

module.exports = IStockProvider;
