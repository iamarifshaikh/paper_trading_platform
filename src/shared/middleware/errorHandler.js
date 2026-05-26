const logger = require('../logger');
const { AppError } = require('../errors/AppError');

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let statusCode = 500;
  let message = 'Internal Server Error';
  let errorCode = 'INTERNAL_ERROR';
  let details = null;

  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
    errorCode = err.code;
    details = err.details;
  } else if (err.name === 'ValidationError') {
    // Handling generic validation errors (if any)
    statusCode = 400;
    message = err.message;
    errorCode = 'VALIDATION_ERROR';
  } else {
    // Log unexpected errors
    logger.error(`Unexpected Error: ${err.message}\nStack: ${err.stack}`);
  }

  const response = {
    success: false,
    message,
    error: {
      code: errorCode,
    },
  };

  if (details) {
    response.error.details = details;
  }

  res.status(statusCode).json(response);
};

module.exports = errorHandler;
