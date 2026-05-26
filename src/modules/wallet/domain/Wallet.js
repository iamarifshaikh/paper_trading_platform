class Wallet {
  constructor({ id, userId, balance, createdAt, updatedAt }) {
    this.id = id;
    this.userId = userId;
    this.balance = balance;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  toDTO() {
    return {
      id: this.id,
      userId: this.userId,
      balance: parseFloat(this.balance),
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}

module.exports = Wallet;
