class GetPortfolio {
  constructor({ tradeRepository, stockProvider }) {
    this.tradeRepository = tradeRepository;
    this.stockProvider = stockProvider;
  }

  async execute(userId) {
    const holdings = await this.tradeRepository.findHoldingsByUser(userId);

    if (holdings.length === 0) {
      return {
        holdings: [],
        totalCostValue: 0.00,
        totalCurrentValue: 0.00,
        totalProfitLoss: 0.00,
        totalProfitLossPercentage: 0.00,
      };
    }

    let totalCostValue = 0.00;
    let totalCurrentValue = 0.00;

    const holdingsWithMetrics = await Promise.all(
      holdings.map(async (holding) => {
        let currentPrice = parseFloat(holding.averagePrice);

        try {
          const liveStock = await this.stockProvider.getStockDetails(holding.stockSymbol);
          if (liveStock) {
            currentPrice = liveStock.price;
          }
        } catch (e) {

        }

        const metrics = holding.calculateMetrics(currentPrice);
        totalCostValue += holding.quantity * parseFloat(holding.averagePrice);
        totalCurrentValue += metrics.currentValue;

        return metrics;
      })
    );

    const totalProfitLoss = totalCurrentValue - totalCostValue;
    const totalProfitLossPercentage =
      totalCostValue > 0 ? (totalProfitLoss / totalCostValue) * 100 : 0.00;

    return {
      holdings: holdingsWithMetrics,
      totalCostValue: parseFloat(totalCostValue.toFixed(2)),
      totalCurrentValue: parseFloat(totalCurrentValue.toFixed(2)),
      totalProfitLoss: parseFloat(totalProfitLoss.toFixed(2)),
      totalProfitLossPercentage: parseFloat(totalProfitLossPercentage.toFixed(2)),
    };
  }
}

module.exports = GetPortfolio;
