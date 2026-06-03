import { errorResponse } from '../utils/response.js';

const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal server error';
  errorResponse(res, message, statusCode);
};

export default errorHandler;
