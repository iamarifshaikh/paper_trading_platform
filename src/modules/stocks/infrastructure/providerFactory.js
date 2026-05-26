const env = require('../../../config/environment');
const mockStockProvider = require('./MockStockProvider');
const YahooFinanceStockProvider = require('./YahooFinanceStockProvider');
const logger = require('../../../shared/logger');

let activeProvider;

if (env.STOCK_PROVIDER === 'yahoo') {
  logger.info('Initializing Real-time Yahoo Finance Stock Provider...');
  activeProvider = new YahooFinanceStockProvider();
} else {
  logger.info('Initializing Local Mock Stock Provider...');
  activeProvider = mockStockProvider;
}

module.exports = activeProvider;
