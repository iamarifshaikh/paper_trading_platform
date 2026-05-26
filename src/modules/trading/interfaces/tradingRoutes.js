const express = require('express');
const validate = require('../../../shared/middleware/validator');
const authGuard = require('../../../shared/middleware/authGuard');
const { tradeStockSchema } = require('./tradingValidators');
const TradingController = require('./TradingController');


const PrismaTradeRepository = require('../infrastructure/PrismaTradeRepository');
const PrismaWalletRepository = require('../../wallet/infrastructure/PrismaWalletRepository');
const stockProvider = require('../../stocks/infrastructure/providerFactory');
const BuyStock = require('../application/BuyStock');
const SellStock = require('../application/SellStock');

const router = express.Router();


const tradeRepository = new PrismaTradeRepository();
const walletRepository = new PrismaWalletRepository();

const buyStockUseCase = new BuyStock({
  tradeRepository,
  walletRepository,
  stockProvider,
});
const sellStockUseCase = new SellStock({
  tradeRepository,
  stockProvider,
});

const controller = new TradingController({
  buyStockUseCase,
  sellStockUseCase,
});

router.use(authGuard);
router.post('/buy', validate({ body: tradeStockSchema }), controller.buy);
router.post('/sell', validate({ body: tradeStockSchema }), controller.sell);

module.exports = router;
