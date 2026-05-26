class Transaction {
  constructor({ id, walletId, type, amount, description, createdAt }) {
    this.id = id;
    this.walletId = walletId;
    this.type = type;
    this.amount = amount;
    this.description = description;
    this.createdAt = createdAt;
  }

  toDTO() {
    return {
      id: this.id,
      walletId: this.walletId,
      type: this.type,
      amount: parseFloat(this.amount),
      description: this.description,
      createdAt: this.createdAt,
    };
  }
}

module.exports = Transaction;
