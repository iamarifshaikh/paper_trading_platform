class SearchStocks {
  constructor({ stockProvider }) {
    this.stockProvider = stockProvider;
  }

  async execute(query) {
    const stocks = await this.stockProvider.searchStocks(query);
    return stocks.map((stock) => stock.toDTO());
  }
}

module.exports = SearchStocks;
