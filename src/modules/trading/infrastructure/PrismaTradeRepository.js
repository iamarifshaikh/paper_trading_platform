const ITradeRepository = require('../domain/ITradeRepository');
const Trade = require('../domain/Trade');
const Holding = require('../domain/Holding');
const prisma = require('../../../shared/database/prisma');

class PrismaTradeRepository extends ITradeRepository {
  constructor() {
    super();
    this.db = prisma;
  }

  _toTradeEntity(dbTrade) {
    if (!dbTrade) return null;
    return new Trade({
      id: dbTrade.id,
      userId: dbTrade.userId,
      stockSymbol: dbTrade.stockSymbol,
      type: dbTrade.type,
      quantity: dbTrade.quantity,
      price: dbTrade.price,
      totalAmount: dbTrade.totalAmount,
      createdAt: dbTrade.createdAt,
    });
  }

  _toHoldingEntity(dbHolding) {
    if (!dbHolding) return null;
    return new Holding({
      id: dbHolding.id,
      userId: dbHolding.userId,
      stockSymbol: dbHolding.stockSymbol,
      quantity: dbHolding.quantity,
      averagePrice: dbHolding.averagePrice,
      createdAt: dbHolding.createdAt,
      updatedAt: dbHolding.updatedAt,
    });
  }

  async findHolding(userId, stockSymbol) {
    const holding = await this.db.holding.findUnique({
      where: {
        userId_stockSymbol: {
          userId,
          stockSymbol: stockSymbol.toUpperCase(),
        },
      },
    });
    return this._toHoldingEntity(holding);
  }

  async findHoldingsByUser(userId) {
    const holdings = await this.db.holding.findMany({
      where: { userId },
    });
    return holdings.map(this._toHoldingEntity);
  }

  async executeBuyTrade({ userId, stockSymbol, quantity, price, totalAmount }) {
    // Run everything in a single db transaction
    const result = await this.db.$transaction(async (tx) => {
      // 1. Get user's wallet
      const wallet = await tx.wallet.findUnique({
        where: { userId },
      });

      if (!wallet) {
        throw new Error('Wallet not found');
      }

      // Check balance (double check inside transaction to prevent race conditions)
      if (wallet.balance.lessThan(totalAmount)) {
        throw new Error('INSUFFICIENT_FUNDS');
      }

      // 2. Deduct wallet balance
      const updatedWallet = await tx.wallet.update({
        where: { id: wallet.id },
        data: {
          balance: { decrement: totalAmount },
        },
      });

      // 3. Create wallet transaction record
      await tx.transaction.create({
        data: {
          walletId: wallet.id,
          type: 'BUY',
          amount: totalAmount,
          description: `Bought ${quantity} shares of ${stockSymbol.toUpperCase()} at ₹${price}`,
        },
      });

      // 4. Create trade record
      const trade = await tx.trade.create({
        data: {
          userId,
          stockSymbol: stockSymbol.toUpperCase(),
          type: 'BUY',
          quantity,
          price,
          totalAmount,
        },
      });

      // 5. Update holdings
      const holding = await tx.holding.findUnique({
        where: {
          userId_stockSymbol: {
            userId,
            stockSymbol: stockSymbol.toUpperCase(),
          },
        },
      });

      let updatedHolding;
      if (holding) {
        // Calculate new average price
        const currentQty = holding.quantity;
        const currentAvgPrice = holding.averagePrice;
        const newQty = currentQty + quantity;

        // Formula: ((currQty * currAvg) + (buyQty * buyPrice)) / newQty
        const costBasis = currentAvgPrice.times(currentQty).plus(totalAmount);
        const newAvgPrice = costBasis.dividedBy(newQty);

        updatedHolding = await tx.holding.update({
          where: { id: holding.id },
          data: {
            quantity: newQty,
            averagePrice: newAvgPrice,
          },
        });
      } else {
        // Create new holding
        updatedHolding = await tx.holding.create({
          data: {
            userId,
            stockSymbol: stockSymbol.toUpperCase(),
            quantity,
            averagePrice: price,
          },
        });
      }

      return { trade, holding: updatedHolding };
    });

    return {
      trade: this._toTradeEntity(result.trade),
      holding: this._toHoldingEntity(result.holding),
    };
  }

  async executeSellTrade({ userId, stockSymbol, quantity, price, totalAmount, currentHolding }) {
    const result = await this.db.$transaction(async (tx) => {
      // 1. Get user's wallet
      const wallet = await tx.wallet.findUnique({
        where: { userId },
      });

      if (!wallet) {
        throw new Error('Wallet not found');
      }

      // 2. Add to wallet balance
      const updatedWallet = await tx.wallet.update({
        where: { id: wallet.id },
        data: {
          balance: { increment: totalAmount },
        },
      });

      // 3. Create transaction record
      await tx.transaction.create({
        data: {
          walletId: wallet.id,
          type: 'SELL',
          amount: totalAmount,
          description: `Sold ${quantity} shares of ${stockSymbol.toUpperCase()} at ₹${price}`,
        },
      });

      // 4. Create trade record
      const trade = await tx.trade.create({
        data: {
          userId,
          stockSymbol: stockSymbol.toUpperCase(),
          type: 'SELL',
          quantity,
          price,
          totalAmount,
        },
      });

      // 5. Update holdings
      const holding = await tx.holding.findUnique({
        where: {
          userId_stockSymbol: {
            userId,
            stockSymbol: stockSymbol.toUpperCase(),
          },
        },
      });

      if (!holding || holding.quantity < quantity) {
        throw new Error('INSUFFICIENT_HOLDINGS');
      }

      const newQty = holding.quantity - quantity;
      let updatedHolding = null;

      if (newQty === 0) {
        // Delete the holding
        await tx.holding.delete({
          where: { id: holding.id },
        });
      } else {
        // Update holding with remaining quantity
        updatedHolding = await tx.holding.update({
          where: { id: holding.id },
          data: {
            quantity: newQty,
          },
        });
      }

      return { trade, holding: updatedHolding };
    });

    return {
      trade: this._toTradeEntity(result.trade),
      holding: result.holding ? this._toHoldingEntity(result.holding) : null,
    };
  }
}

module.exports = PrismaTradeRepository;
