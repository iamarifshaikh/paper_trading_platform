const { z } = require('zod');

const getDetailsSchema = z.object({
  symbol: z.string().min(1, { message: 'Stock symbol is required' }),
});

const searchSchema = z.object({
  q: z.string().min(1, { message: 'Search query is required' }),
});

module.exports = {
  getDetailsSchema,
  searchSchema,
};
