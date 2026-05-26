class TradingController {
  constructor({ buyStockUseCase, sellStockUseCase }) {
    this.buyStockUseCase = buyStockUseCase;
    this.sellStockUseCase = sellStockUseCase;
  }

  buy = async (req, res, next) => {
    try {
      const userId = req.user.id;
      const { symbol, quantity } = req.body;

      const result = await this.buyStockUseCase.execute({
        userId,
        stockSymbol: symbol,
        quantity,
      });

      res.status(200).json({
        success: true,
        message: `Successfully bought ${quantity} shares of ${symbol}`,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };

  sell = async (req, res, next) => {
    try {
      const userId = req.user.id;
      const { symbol, quantity } = req.body;

      const result = await this.sellStockUseCase.execute({
        userId,
        stockSymbol: symbol,
        quantity,
      });

      res.status(200).json({
        success: true,
        message: `Successfully sold ${quantity} shares of ${symbol}`,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };
}

module.exports = TradingController;
