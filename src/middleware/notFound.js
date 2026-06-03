import { errorResponse } from '../utils/response.js';

const notFound = (req, res) => {
  errorResponse(res, `Route not found: ${req.originalUrl}`, 404);
};

export default notFound;
