const { BadRequestError } = require('../errors/AppError');

/**
 * Validates request parts using Zod schemas
 * @param {object} schemas - An object containing schemas for body, query, and/or params
 * @returns {import('express').RequestHandler}
 */
const validate = (schemas) => {
  return (req, res, next) => {
    try {
      if (schemas.body) {
        req.body = schemas.body.parse(req.body);
      }
      if (schemas.query) {
        req.query = schemas.query.parse(req.query);
      }
      if (schemas.params) {
        req.params = schemas.params.parse(req.params);
      }
      next();
    } catch (error) {
      if (error.name === 'ZodError') {
        const formattedErrors = error.errors.map((err) => ({
          field: err.path.join('.'),
          message: err.message,
        }));
        return next(new BadRequestError('Validation failed', 'VALIDATION_ERROR', formattedErrors));
      }
      next(error);
    }
  };
};

module.exports = validate;
