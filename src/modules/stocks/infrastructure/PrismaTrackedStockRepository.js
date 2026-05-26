const ITrackedStockRepository = require('../domain/ITrackedStockRepository');
const prisma = require('../../../shared/database/prisma');

class PrismaTrackedStockRepository extends ITrackedStockRepository {
  constructor() {
    super();
    this.db = prisma;
  }

  async findAll() {
    return this.db.trackedStock.findMany({
      orderBy: { symbol: 'asc' },
    });
  }

  async findPaginated(page, limit) {
    const skip = (page - 1) * limit;

    // Use transaction for consistency
    const [items, total] = await this.db.$transaction([
      this.db.trackedStock.findMany({
        skip,
        take: limit,
        orderBy: { symbol: 'asc' },
      }),
      this.db.trackedStock.count(),
    ]);

    return { items, total };
  }

  async add(symbol, name, exchange = null) {
    return this.db.trackedStock.upsert({
      where: { symbol: symbol.toUpperCase() },
      update: { name, exchange },
      create: { symbol: symbol.toUpperCase(), name, exchange },
    });
  }
}

module.exports = PrismaTrackedStockRepository;
