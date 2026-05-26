const { z } = require('zod');

const tradeStockSchema = z.object({
  symbol: z
    .string()
    .min(1, { message: 'Stock symbol is required' })
    .transform((val) => val.toUpperCase().trim()),
  quantity: z
    .number({ required_error: 'Quantity is required' })
    .int({ message: 'Quantity must be an integer' })
    .positive({ message: 'Quantity must be greater than zero' }),
});

module.exports = {
  tradeStockSchema,
};
