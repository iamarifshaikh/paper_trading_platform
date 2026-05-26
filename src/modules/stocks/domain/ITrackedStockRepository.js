/* eslint-disable no-unused-vars */
class ITrackedStockRepository {
  async findAll() {
    throw new Error('Method findAll() must be implemented');
  }

  async findPaginated(page, limit) {
    throw new Error('Method findPaginated() must be implemented');
  }

  async add(symbol, name, exchange) {
    throw new Error('Method add() must be implemented');
  }
}

module.exports = ITrackedStockRepository;
