const prisma = require('./prisma');
const bcrypt = require('bcryptjs');
const logger = require('../logger');

async function main() {
  logger.info('Starting database seeding...');

  const testEmail = 'test@example.com';
  const testPassword = 'password123';

  // Seed tracked stocks so that the stock listing is database-driven
  const trackedStocks = [
    { symbol: 'RELIANCE', name: 'Reliance Industries Limited', exchange: 'NSE' },
    { symbol: 'TCS', name: 'Tata Consultancy Services Limited', exchange: 'NSE' },
    { symbol: 'INFY', name: 'Infosys Limited', exchange: 'NSE' },
    { symbol: 'HDFCBANK', name: 'HDFC Bank Limited', exchange: 'NSE' },
    { symbol: 'ICICIBANK', name: 'ICICI Bank Limited', exchange: 'NSE' },
    { symbol: 'TATASTEEL', name: 'Tata Steel Limited', exchange: 'NSE' },
    { symbol: 'ITC', name: 'ITC Limited', exchange: 'NSE' },
    { symbol: 'SBIN', name: 'State Bank of India', exchange: 'NSE' },
    { symbol: 'BHARTIARTL', name: 'Bharti Airtel Limited', exchange: 'NSE' },
    { symbol: 'WIPRO', name: 'Wipro Limited', exchange: 'NSE' },
    { symbol: 'TATAMOTORS', name: 'Tata Motors Limited', exchange: 'NSE' },
    { symbol: 'MARUTI', name: 'Maruti Suzuki India Limited', exchange: 'NSE' },
    { symbol: 'BAJFINANCE', name: 'Bajaj Finance Limited', exchange: 'NSE' },
    { symbol: 'ASIANPAINT', name: 'Asian Paints Limited', exchange: 'NSE' },
    { symbol: 'SUNPHARMA', name: 'Sun Pharmaceutical Industries Limited', exchange: 'NSE' },
    { symbol: 'TITAN', name: 'Titan Company Limited', exchange: 'NSE' },
    { symbol: 'LT', name: 'Larsen & Toubro Limited', exchange: 'NSE' },
    { symbol: 'ULTRACEMCO', name: 'UltraTech Cement Limited', exchange: 'NSE' },
    { symbol: 'ADANIENT', name: 'Adani Enterprises Limited', exchange: 'NSE' },
    { symbol: 'NTPC', name: 'NTPC Limited', exchange: 'NSE' },
    { symbol: 'AAPL', name: 'Apple Inc.', exchange: 'NASDAQ' },
    { symbol: 'MSFT', name: 'Microsoft Corporation', exchange: 'NASDAQ' },
    { symbol: 'GOOG', name: 'Alphabet Inc.', exchange: 'NASDAQ' },
    { symbol: 'AMZN', name: 'Amazon.com, Inc.', exchange: 'NASDAQ' },
    { symbol: 'TSLA', name: 'Tesla, Inc.', exchange: 'NASDAQ' },
    { symbol: 'NVDA', name: 'NVIDIA Corporation', exchange: 'NASDAQ' },
    { symbol: 'META', name: 'Meta Platforms, Inc.', exchange: 'NASDAQ' },
    { symbol: 'NFLX', name: 'Netflix, Inc.', exchange: 'NASDAQ' },
    { symbol: 'DIS', name: 'The Walt Disney Company', exchange: 'NYSE' },
    { symbol: 'AMD', name: 'Advanced Micro Devices, Inc.', exchange: 'NASDAQ' }
  ];

  logger.info('Seeding tracked stocks...');
  for (const stock of trackedStocks) {
    await prisma.trackedStock.upsert({
      where: { symbol: stock.symbol },
      update: { name: stock.name, exchange: stock.exchange },
      create: { symbol: stock.symbol, name: stock.name, exchange: stock.exchange },
    });
  }
  logger.info(`Seeded ${trackedStocks.length} tracked stocks.`);

  // Check if test user already exists
  const existingUser = await prisma.user.findUnique({
    where: { email: testEmail },
  });

  if (!existingUser) {
    // Hash password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(testPassword, salt);

    // Seed user and wallet in a transaction
    await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email: testEmail,
          passwordHash,
          firstName: 'Test',
          lastName: 'User',
        },
      });

      await tx.wallet.create({
        data: {
          userId: user.id,
          balance: 1000000.00, // ₹10,00,000
        },
      });

      logger.info(`Seeded test user successfully:`);
      logger.info(`Email: ${testEmail}`);
      logger.info(`Password: ${testPassword}`);
    });
  } else {
    logger.info(`Test user already exists: ${testEmail}`);
  }

  logger.info('Database seeding completed successfully.');
}

main()
  .catch((e) => {
    logger.error(`Error seeding database: ${e.message}`);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
