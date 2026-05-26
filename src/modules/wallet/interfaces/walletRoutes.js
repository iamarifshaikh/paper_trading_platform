const express = require('express');
const authGuard = require('../../../shared/middleware/authGuard');
const WalletController = require('./WalletController');

// Application dependencies
const PrismaWalletRepository = require('../infrastructure/PrismaWalletRepository');
const GetWallet = require('../application/GetWallet');
const GetTransactions = require('../application/GetTransactions');

const router = express.Router();

// Dependency Injection setup
const walletRepository = new PrismaWalletRepository();
const getWalletUseCase = new GetWallet({ walletRepository });
const getTransactionsUseCase = new GetTransactions({ walletRepository });

const controller = new WalletController({
  getWalletUseCase,
  getTransactionsUseCase,
});

// Endpoints (All require authentication)
router.use(authGuard);
router.get('/', controller.getBalance);
router.get('/transactions', controller.getTransactions);

module.exports = router;
