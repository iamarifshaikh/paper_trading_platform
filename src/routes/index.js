const express = require('express');

const authRoutes = require('../modules/auth/interfaces/authRoutes');
const walletRoutes = require('../modules/wallet/interfaces/walletRoutes');
const stocksRoutes = require('../modules/stocks/interfaces/stocksRoutes');
const tradingRoutes = require('../modules/trading/interfaces/tradingRoutes');
const portfolioRoutes = require('../modules/portfolio/interfaces/portfolioRoutes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/wallet', walletRoutes);
router.use('/stocks', stocksRoutes);
router.use('/trades', tradingRoutes);
router.use('/portfolio', portfolioRoutes);

module.exports = router;
