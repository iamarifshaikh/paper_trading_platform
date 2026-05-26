class Stock {
  constructor({ symbol, name, price, change, changePercent, lastUpdated }) {
    this.symbol = symbol.toUpperCase();
    this.name = name;
    this.price = price;
    this.change = change;
    this.changePercent = changePercent;
    this.lastUpdated = lastUpdated || new Date();
  }

  toDTO() {
    return {
      symbol: this.symbol,
      name: this.name,
      price: parseFloat(this.price),
      change: parseFloat(this.change),
      changePercent: parseFloat(this.changePercent),
      lastUpdated: this.lastUpdated,
    };
  }
}

module.exports = Stock;
