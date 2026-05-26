class PortfolioController {
  constructor({ getPortfolioUseCase }) {
    this.getPortfolioUseCase = getPortfolioUseCase;
  }

  getPortfolio = async (req, res, next) => {
    try {
      const userId = req.user.id;
      const portfolio = await this.getPortfolioUseCase.execute(userId);

      res.status(200).json({
        success: true,
        data: portfolio,
      });
    } catch (error) {
      next(error);
    }
  };
}

module.exports = PortfolioController;
