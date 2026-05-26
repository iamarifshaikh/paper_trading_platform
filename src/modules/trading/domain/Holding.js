class Holding {
  constructor({ id, userId, stockSymbol, quantity, averagePrice, createdAt, updatedAt }) {
    this.id = id;
    this.userId = userId;
    this.stockSymbol = stockSymbol.toUpperCase();
    this.quantity = quantity;
    this.averagePrice = averagePrice;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  toDTO() {
    return {
      id: this.id,
      userId: this.userId,
      stockSymbol: this.stockSymbol,
      quantity: this.quantity,
      averagePrice: parseFloat(this.averagePrice),
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }

  calculateMetrics(currentPrice) {
    const qty = this.quantity;
    const avgPrice = parseFloat(this.averagePrice);
    const currPrice = parseFloat(currentPrice);

    const costBasis = qty * avgPrice;
    const currentValue = qty * currPrice;
    const profitLoss = currentValue - costBasis;
    const profitLossPercentage = costBasis > 0 ? (profitLoss / costBasis) * 100 : 0.0;

    return {
      stockSymbol: this.stockSymbol,
      quantity: qty,
      averageBuyPrice: avgPrice,
      currentPrice: currPrice,
      currentValue: parseFloat(currentValue.toFixed(2)),
      profitLoss: parseFloat(profitLoss.toFixed(2)),
      profitLossPercentage: parseFloat(profitLossPercentage.toFixed(2)),
    };
  }
}

module.exports = Holding;
