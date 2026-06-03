const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    const error = new Error('You are not authorised to access this resource');
    error.statusCode = 403;
    next(error);
    return;
  }

  next();
};

export default authorize;
