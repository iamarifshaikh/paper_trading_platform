class StocksController {
  constructor({ listStocksUseCase, getStockDetailsUseCase, searchStocksUseCase }) {
    this.listStocksUseCase = listStocksUseCase;
    this.getStockDetailsUseCase = getStockDetailsUseCase;
    this.searchStocksUseCase = searchStocksUseCase;
  }

  list = async (req, res, next) => {
    try {
      const page = parseInt(req.query.page, 10) || 1;
      const limit = parseInt(req.query.limit, 10) || 20;

      const symbolsQuery = req.query.symbols;
      const symbolsArray = symbolsQuery
        ? symbolsQuery.split(',').map((s) => s.trim()).filter(Boolean)
        : null;

      const result = await this.listStocksUseCase.execute({
        page,
        limit,
        symbolsFromQuery: symbolsArray,
      });

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };

  details = async (req, res, next) => {
    try {
      const { symbol } = req.params;
      const stock = await this.getStockDetailsUseCase.execute(symbol);
      res.status(200).json({
        success: true,
        data: stock,
      });
    } catch (error) {
      next(error);
    }
  };

  search = async (req, res, next) => {
    try {
      const { q } = req.query;
      const stocks = await this.searchStocksUseCase.execute(q);
      res.status(200).json({
        success: true,
        data: { stocks },
      });
    } catch (error) {
      next(error);
    }
  };
}

module.exports = StocksController;
