class Trade {
  constructor({ id, userId, stockSymbol, type, quantity, price, totalAmount, createdAt }) {
    this.id = id;
    this.userId = userId;
    this.stockSymbol = stockSymbol.toUpperCase();
    this.type = type; 
    this.quantity = quantity;
    this.price = price;
    this.totalAmount = totalAmount;
    this.createdAt = createdAt;
  }

  toDTO() {
    return {
      id: this.id,
      userId: this.userId,
      stockSymbol: this.stockSymbol,
      type: this.type,
      quantity: this.quantity,
      price: parseFloat(this.price),
      totalAmount: parseFloat(this.totalAmount),
      createdAt: this.createdAt,
    };
  }
}

module.exports = Trade;
