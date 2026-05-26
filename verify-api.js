const app = require('./src/app');
const prisma = require('./src/shared/database/prisma');
const logger = require('./src/shared/logger');

const PORT = 5001;
const BASE_URL = `http://localhost:${PORT}/api`;

async function runTests() {
  logger.info('Starting integration tests...');

  // Start the server
  const server = app.listen(PORT, async () => {
    logger.info(`Test server listening on port ${PORT}`);

    let token = '';
    let testEmail = `user_${Date.now()}@example.com`;
    let testPassword = 'password123';

    try {
      // 1. Register User
      logger.info('--- 1. Testing Registration ---');
      const regRes = await fetch(`${BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: testEmail,
          password: testPassword,
          firstName: 'John',
          lastName: 'Doe',
        }),
      });
      const regData = await regRes.json();
      assert(regRes.ok, `Registration failed: ${JSON.stringify(regData)}`);
      assert(regData.success === true, 'Response success should be true');
      assert(regData.data.accessToken, 'Token should be present');
      logger.info('✅ Registration test passed!');

      // 2. Login User
      logger.info('--- 2. Testing Login ---');
      const logRes = await fetch(`${BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: testEmail,
          password: testPassword,
        }),
      });
      const logData = await logRes.json();
      assert(logRes.ok, `Login failed: ${JSON.stringify(logData)}`);
      assert(logData.success === true, 'Response success should be true');
      token = logData.data.accessToken;
      logger.info('✅ Login test passed!');

      const headers = {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      };

      // 3. Current User Profile
      logger.info('--- 3. Testing Get Profile ---');
      const profRes = await fetch(`${BASE_URL}/auth/profile`, { headers });
      const profData = await profRes.json();
      assert(profRes.ok, `Profile fetch failed: ${JSON.stringify(profData)}`);
      assert(profData.data.user.email === testEmail, 'Profile email mismatch');
      logger.info('✅ Profile test passed!');

      // 4. Wallet Balance
      logger.info('--- 4. Testing Wallet Balance ---');
      const walletRes = await fetch(`${BASE_URL}/wallet`, { headers });
      const walletData = await walletRes.json();
      assert(walletRes.ok, `Wallet fetch failed: ${JSON.stringify(walletData)}`);
      assert(walletData.data.balance === 1000000, `Initial balance should be 1000000, got ${walletData.data.balance}`);
      logger.info('✅ Initial wallet balance test passed!');

      // 5. Stocks APIs
      logger.info('--- 5. Testing Stocks List ---');
      const stocksRes = await fetch(`${BASE_URL}/stocks`, { headers });
      const stocksData = await stocksRes.json();
      assert(stocksRes.ok, 'Get stocks list failed');
      assert(stocksData.data.stocks.length > 0, 'Stocks list should not be empty');
      logger.info(`✅ Stocks list test passed! Found ${stocksData.data.stocks.length} stocks.`);

      logger.info('--- Testing Stocks Search ---');
      const searchRes = await fetch(`${BASE_URL}/stocks/search?q=tata`, { headers });
      const searchData = await searchRes.json();
      assert(searchRes.ok, 'Stocks search failed');
      assert(searchData.data.stocks.length > 0, 'Search for "tata" should return results');
      assert(
        searchData.data.stocks.some((s) => s.symbol === 'TCS'),
        'Search results should include TCS'
      );
      logger.info('✅ Stocks search test passed!');

      logger.info('--- Testing Stock Details ---');
      const detailsRes = await fetch(`${BASE_URL}/stocks/WIPRO`, { headers });
      const detailsData = await detailsRes.json();
      assert(detailsRes.ok, 'Stock details failed');
      assert(detailsData.data.symbol === 'WIPRO', 'Stock details symbol mismatch');
      const livePrice = detailsData.data.price;
      logger.info(`✅ Stock details test passed! WIPRO price is ₹${livePrice}`);

      // 6. Trading (Buy Stock)
      logger.info('--- 6. Testing Buy Stock ---');
      const buyRes = await fetch(`${BASE_URL}/trades/buy`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ symbol: 'WIPRO', quantity: 10 }),
      });
      const buyData = await buyRes.json();
      assert(buyRes.ok, `Buy stock failed: ${JSON.stringify(buyData)}`);
      assert(buyData.success === true, 'Buy trade should succeed');
      assert(buyData.data.trade.type === 'BUY', 'Trade type should be BUY');
      assert(buyData.data.trade.quantity === 10, 'Trade quantity should be 10');
      logger.info('✅ Buy stock test passed!');

      // 7. Trading Rule (Cannot buy if insufficient balance)
      logger.info('--- 7. Testing Insufficient Balance Rule ---');
      const failedBuyRes = await fetch(`${BASE_URL}/trades/buy`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ symbol: 'WIPRO', quantity: 999999 }),
      });
      const failedBuyData = await failedBuyRes.json();
      assert(failedBuyRes.status === 400, 'Buy should fail with 400 Bad Request');
      assert(failedBuyData.success === false, 'success flag should be false');
      assert(failedBuyData.error.code === 'INSUFFICIENT_FUNDS', `Expected INSUFFICIENT_FUNDS error code, got ${failedBuyData.error.code}`);
      logger.info('✅ Insufficient balance rule test passed!');

      // 8. View Portfolio
      logger.info('--- 8. Testing Portfolio Retrieval ---');
      const portRes = await fetch(`${BASE_URL}/portfolio`, { headers });
      const portData = await portRes.json();
      assert(portRes.ok, 'Portfolio fetch failed');
      const holding = portData.data.holdings.find((h) => h.stockSymbol === 'WIPRO');
      assert(holding, 'WIPRO should be in portfolio');
      assert(holding.quantity === 10, `Expected 10 shares of WIPRO, got ${holding.quantity}`);
      assert(holding.averageBuyPrice === livePrice, 'Average buy price mismatch');
      logger.info('✅ Portfolio verification test passed!');

      // 9. Trading (Sell Stock)
      logger.info('--- 9. Testing Sell Stock ---');
      const sellRes = await fetch(`${BASE_URL}/trades/sell`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ symbol: 'WIPRO', quantity: 4 }),
      });
      const sellData = await sellRes.json();
      assert(sellRes.ok, `Sell stock failed: ${JSON.stringify(sellData)}`);
      assert(sellData.success === true, 'Sell trade should succeed');
      assert(sellData.data.trade.type === 'SELL', 'Trade type should be SELL');
      assert(sellData.data.trade.quantity === 4, 'Trade quantity should be 4');
      logger.info('✅ Sell stock test passed!');

      // 10. Check Portfolio after sell
      logger.info('--- 10. Testing Portfolio updates after sale ---');
      const port2Res = await fetch(`${BASE_URL}/portfolio`, { headers });
      const port2Data = await port2Res.json();
      const holding2 = port2Data.data.holdings.find((h) => h.stockSymbol === 'WIPRO');
      assert(holding2, 'WIPRO should still be in portfolio');
      assert(holding2.quantity === 6, `Expected remaining quantity of 6, got ${holding2.quantity}`);
      logger.info('✅ Portfolio post-sale updates test passed!');

      // 11. Trading Rule (Cannot sell more shares than owned)
      logger.info('--- 11. Testing Insufficient Holdings Rule ---');
      const failedSellRes = await fetch(`${BASE_URL}/trades/sell`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ symbol: 'WIPRO', quantity: 20 }),
      });
      const failedSellData = await failedSellRes.json();
      assert(failedSellRes.status === 400, 'Sell should fail with 400 Bad Request');
      assert(failedSellData.success === false, 'success flag should be false');
      assert(failedSellData.error.code === 'INSUFFICIENT_HOLDINGS', `Expected INSUFFICIENT_HOLDINGS error code, got ${failedSellData.error.code}`);
      logger.info('✅ Insufficient holdings rule test passed!');

      // 12. Transaction history
      logger.info('--- 12. Testing Wallet Transaction History ---');
      const txRes = await fetch(`${BASE_URL}/wallet/transactions`, { headers });
      const txData = await txRes.json();
      assert(txRes.ok, 'Transactions history failed');
      const transactions = txData.data.transactions;
      assert(transactions.length === 2, `Expected 2 transactions (BUY and SELL), got ${transactions.length}`);
      assert(transactions[0].type === 'SELL', 'Most recent transaction should be SELL');
      assert(transactions[1].type === 'BUY', 'Older transaction should be BUY');
      logger.info('✅ Transaction history verification test passed!');

      logger.info('\n🎉 ALL INTEGRATION TESTS PASSED SUCCESSFULLY! 🎉\n');

    } catch (e) {
      logger.error(`❌ Integration tests failed: ${e.message}\n${e.stack}`);
      process.exitCode = 1;
    } finally {
      logger.info('Shutting down test server...');
      server.close(async () => {
        await prisma.$disconnect();
        logger.info('Tests completed.');
        process.exit(process.exitCode || 0);
      });
    }
  });
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

runTests();
