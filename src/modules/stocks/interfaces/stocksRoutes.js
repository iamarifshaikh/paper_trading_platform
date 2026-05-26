const express = require('express');
const validate = require('../../../shared/middleware/validator');
const authGuard = require('../../../shared/middleware/authGuard');
const { getDetailsSchema, searchSchema } = require('./stocksValidators');
const StocksController = require('./StocksController');

// Application dependencies
const stockProvider = require('../infrastructure/providerFactory');
const PrismaTrackedStockRepository = require('../infrastructure/PrismaTrackedStockRepository');
const ListStocks = require('../application/ListStocks');
const GetStockDetails = require('../application/GetStockDetails');
const SearchStocks = require('../application/SearchStocks');

const router = express.Router();

// Dependency Injection
const trackedStockRepository = new PrismaTrackedStockRepository();

const listStocksUseCase = new ListStocks({ trackedStockRepository, stockProvider });
const getStockDetailsUseCase = new GetStockDetails({ stockProvider });
const searchStocksUseCase = new SearchStocks({ stockProvider });

const controller = new StocksController({
  listStocksUseCase,
  getStockDetailsUseCase,
  searchStocksUseCase,
});

// Endpoints
router.use(authGuard);
router.get('/', controller.list);
router.get('/search', validate({ query: searchSchema }), controller.search);
router.get('/:symbol', validate({ params: getDetailsSchema }), controller.details);

module.exports = router;
