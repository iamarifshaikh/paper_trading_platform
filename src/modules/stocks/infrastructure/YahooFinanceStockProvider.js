const YahooFinance = require('yahoo-finance2').default;
const yahooFinance = new YahooFinance();
const IStockProvider = require('../domain/IStockProvider');
const Stock = require('../domain/Stock');
const logger = require('../../../shared/logger');

class YahooFinanceStockProvider extends IStockProvider {
  constructor() {
    super();
  }

  _mapToEntity(quote) {
    if (!quote) return null;

    const cleanSymbol = quote.symbol.split('.')[0].toUpperCase();

    let lastUpdated = new Date();
    if (quote.regularMarketTime) {
      if (quote.regularMarketTime instanceof Date) {
        lastUpdated = quote.regularMarketTime;
      } else if (typeof quote.regularMarketTime === 'number') {
        // If it's a unix epoch timestamp in seconds, convert to milliseconds
        lastUpdated = new Date(quote.regularMarketTime * 1000);
      } else {
        lastUpdated = new Date(quote.regularMarketTime);
      }
    }

    return new Stock({
      symbol: cleanSymbol,
      name: quote.longName || quote.shortName || quote.symbol,
      price: quote.regularMarketPrice || 0.00,
      change: quote.regularMarketChange || 0.00,
      changePercent: quote.regularMarketChangePercent || 0.00,
      lastUpdated,
    });
  }

  async getStockList(symbols) {
    if (!symbols || symbols.length === 0) {
      return [];
    }

    try {
      const targetSymbols = symbols.map(s => {
            let symbolStr = s.toUpperCase().trim();
            const usTechStocks = ['AAPL', 'MSFT', 'GOOG', 'AMZN', 'TSLA', 'NVDA', 'META', 'NFLX', 'DIS', 'AMD'];
            if (!symbolStr.includes('.') && !usTechStocks.includes(symbolStr)) {
              symbolStr = `${symbolStr}.NS`;
            }
            return symbolStr;
          });

      logger.info(`Fetching live stock quotes from Yahoo Finance for ${targetSymbols.length} symbols...`);
      const quotes = await Promise.all(
        targetSymbols.map(async (symbol) => {
          try {
            return await yahooFinance.quote(symbol);
          } catch (err) {
            logger.warn(`Failed to fetch live quote for ${symbol}: ${err.message}`);
            return null;
          }
        })
      );

      return quotes
        .filter(Boolean)
        .map((quote) => this._mapToEntity(quote));
    } catch (error) {
      logger.error(`Error in YahooFinanceStockProvider.getStockList: ${error.message}`);
      throw error;
    }
  }

  async getStockDetails(symbol) {
    let ticker = symbol.toUpperCase().trim();

    if (!ticker.includes('.')) {
      ticker = `${ticker}.NS`;
    }

    try {
      logger.info(`Fetching live quote for ${ticker} from Yahoo Finance...`);
      const quote = await yahooFinance.quote(ticker);
      return this._mapToEntity(quote);
    } catch (error) {

      if (ticker.endsWith('.NS') && !symbol.includes('.')) {
        try {
          logger.info(`Retrying live quote for direct symbol ${symbol} from Yahoo Finance...`);
          const fallbackQuote = await yahooFinance.quote(symbol.toUpperCase());
          return this._mapToEntity(fallbackQuote);
        } catch (fallbackError) {
          logger.warn(`Fallback quote fetch failed for ${symbol}: ${fallbackError.message}`);
        }
      }
      logger.warn(`Failed to fetch live details for ${symbol}: ${error.message}`);
      return null;
    }
  }

  async searchStocks(query) {
    if (!query) return [];
    try {
      logger.info(`Searching stocks for query: "${query}" on Yahoo Finance...`);
      const result = await yahooFinance.search(query);
      const quotes = result.quotes || [];

      return quotes
        .filter((q) => q.quoteType === 'EQUITY' && q.symbol)
        .map((q) => {

          const cleanSymbol = q.symbol.split('.')[0].toUpperCase();
          return new Stock({
            symbol: cleanSymbol,
            name: q.longname || q.shortname || q.symbol,
            price: q.regularMarketPrice || 0.00,
            change: q.regularMarketChange || 0.00,
            changePercent: q.regularMarketChangePercent || 0.00,
            lastUpdated: new Date(),
          });
        });
    } catch (error) {
      logger.error(`Error in YahooFinanceStockProvider.searchStocks: ${error.message}`);
      return [];
    }
  }
}

module.exports = YahooFinanceStockProvider;
