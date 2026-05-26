const express = require('express');
const authGuard = require('../../../shared/middleware/authGuard');
const PortfolioController = require('./PortfolioController');


const PrismaTradeRepository = require('../../trading/infrastructure/PrismaTradeRepository');
const stockProvider = require('../../stocks/infrastructure/providerFactory');
const GetPortfolio = require('../application/GetPortfolio');

const router = express.Router();

const tradeRepository = new PrismaTradeRepository();
const getPortfolioUseCase = new GetPortfolio({
  tradeRepository,
  stockProvider,
});

const controller = new PortfolioController({
  getPortfolioUseCase,
});

router.use(authGuard);
router.get('/', controller.getPortfolio);

module.exports = router;
