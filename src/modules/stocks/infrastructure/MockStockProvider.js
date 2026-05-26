const IStockProvider = require('../domain/IStockProvider');
const Stock = require('../domain/Stock');

class MockStockProvider extends IStockProvider {
  constructor() {
    super();

    this.stocks = [
      { symbol: 'RELIANCE', name: 'Reliance Industries Limited', basePrice: 2450.00 },
      { symbol: 'TCS', name: 'Tata Consultancy Services Limited', basePrice: 3250.00 },
      { symbol: 'INFY', name: 'Infosys Limited', basePrice: 1420.00 },
      { symbol: 'HDFCBANK', name: 'HDFC Bank Limited', basePrice: 1520.00 },
      { symbol: 'ICICIBANK', name: 'ICICI Bank Limited', basePrice: 950.00 },
      { symbol: 'TATASTEEL', name: 'Tata Steel Limited', basePrice: 110.00 },
      { symbol: 'ITC', name: 'ITC Limited', basePrice: 420.00 },
      { symbol: 'SBIN', name: 'State Bank of India', basePrice: 580.00 },
      { symbol: 'BHARTIARTL', name: 'Bharti Airtel Limited', basePrice: 820.00 },
      { symbol: 'WIPRO', name: 'Wipro Limited', basePrice: 390.00 },
    ].reduce((acc, stock) => {
      acc[stock.symbol] = {
        symbol: stock.symbol,
        name: stock.name,
        price: stock.basePrice,
        change: 0.00,
        changePercent: 0.00,
        lastUpdated: new Date(),
      };
      return acc;
    }, {});


  }

  _tickPrice(symbol) {
    const stock = this.stocks[symbol];
    if (!stock) return null;


    const now = new Date();
    const timeDiff = (now - stock.lastUpdated) / 1000;

    if (timeDiff > 2) {
    
      const percentage = (Math.random() * 2 - 1) / 100;
      const oldPrice = stock.price;
      const newPrice = Math.max(1.0, oldPrice * (1 + percentage));
      const change = newPrice - oldPrice;
      const changePercent = (change / oldPrice) * 100;

      stock.price = parseFloat(newPrice.toFixed(2));
      stock.change = parseFloat(change.toFixed(2));
      stock.changePercent = parseFloat(changePercent.toFixed(2));
      stock.lastUpdated = now;
    }

    return new Stock(stock);
  }

  async getStockList(symbols) {
    const symbolsToFetch = symbols && symbols.length > 0
      ? symbols.map(s => s.toUpperCase())
      : Object.keys(this.stocks);

    return symbolsToFetch.map((symbol) => {
      if (!this.stocks[symbol]) {
        this.stocks[symbol] = {
          symbol,
          name: `${symbol} Limited`,
          price: parseFloat((500.00 + (Math.random() * 500)).toFixed(2)),
          change: 0.00,
          changePercent: 0.00,
          lastUpdated: new Date(),
        };
      }
      return this._tickPrice(symbol);
    }).filter(Boolean);
  }

  async getStockDetails(symbol) {
    const normalizedSymbol = symbol.toUpperCase();
    const stock = this._tickPrice(normalizedSymbol);
    return stock || null;
  }

  async searchStocks(query) {
    if (!query) return [];
    const normalizedQuery = query.toLowerCase();
    
    return Object.keys(this.stocks)
      .filter(
        (symbol) =>
          symbol.toLowerCase().includes(normalizedQuery) ||
          this.stocks[symbol].name.toLowerCase().includes(normalizedQuery)
      )
      .map((symbol) => this._tickPrice(symbol));
  }
}


const mockStockProviderInstance = new MockStockProvider();
module.exports = mockStockProviderInstance;
