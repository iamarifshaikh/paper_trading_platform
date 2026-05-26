class ListStocks {
  constructor({ trackedStockRepository, stockProvider }) {
    this.trackedStockRepository = trackedStockRepository;
    this.stockProvider = stockProvider;
  }

  async execute({ page = 1, limit = 20, symbolsFromQuery = null } = {}) {
    // 1. If explicit query parameter symbols are supplied, fetch them directly
    if (symbolsFromQuery && symbolsFromQuery.length > 0) {
      const stocks = await this.stockProvider.getStockList(symbolsFromQuery);
      return {
        stocks: stocks.map((stock) => stock.toDTO()),
        pagination: {
          total: symbolsFromQuery.length,
          page: 1,
          limit: symbolsFromQuery.length,
          totalPages: 1,
        },
      };
    }

    // 2. Otherwise, fetch paginated stock metadata from database index
    const { items, total } = await this.trackedStockRepository.findPaginated(page, limit);
    const symbols = items.map((stock) => stock.symbol);

    // 3. Resolve real-time quotes dynamically for the returned page
    const stocks = await this.stockProvider.getStockList(symbols);
    const mappedStocks = stocks.map((stock) => stock.toDTO());

    return {
      stocks: mappedStocks,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}

module.exports = ListStocks;
