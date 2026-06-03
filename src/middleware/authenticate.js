import jwt from 'jsonwebtoken';

const authenticate = (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    const error = new Error('Authentication token missing');
    error.statusCode = 401;
    next(error);
    return;
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET || 'dev-secret');
    next();
  } catch (error) {
    error.message = 'Invalid or expired authentication token';
    error.statusCode = 401;
    next(error);
  }
};

export default authenticate;
