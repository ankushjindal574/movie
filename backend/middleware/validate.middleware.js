const { AppError } = require('./error.middleware');

/**
 * Middleware factory for Joi schema validation.
 * Validates req.body against the provided Joi schema.
 *
 * Usage: router.post('/route', validate(schema), controller)
 */
const validate = (schema) => (req, res, next) => {
  const { error } = schema.validate(req.body, {
    abortEarly: false,   // Return all errors, not just the first
    stripUnknown: true,  // Remove unknown fields from req.body
  });

  if (error) {
    const messages = error.details.map((d) => d.message.replace(/"/g, '')).join(', ');
    return next(new AppError(`Validation error: ${messages}`, 400));
  }

  next();
};

module.exports = { validate };
