import { ApiError } from '../utils/ApiError.js';

export const validate = (schema) => {
  return (req, res, next) => {
    try {
      const parsed = schema.parse({
        body: req.body,
        query: req.query,
        params: req.params,
      });

      // Assign parsed & sanitized data back to req
      if (parsed.body) req.body = parsed.body;
      if (parsed.query) req.query = parsed.query;
      if (parsed.params) req.params = parsed.params;

      next();
    } catch (error) {
      if (error.errors) {
        const errorMessages = error.errors.map(
          (err) => `${err.path.slice(1).join('.') || 'field'}: ${err.message}`
        );
        return next(ApiError.unprocessable('Validation Error', errorMessages));
      }
      return next(ApiError.unprocessable(error.message));
    }
  };
};
