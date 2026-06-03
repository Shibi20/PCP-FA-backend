export const successResponse = (res, message = 'Operation successful', data = {}, statusCode = 200) =>
  res.status(statusCode).json({
    success: true,
    message,
    data
  });

export const errorResponse = (res, message = 'Error message', statusCode = 500) =>
  res.status(statusCode).json({
    success: false,
    message
  });

export const buildSuccess = (message = 'Operation successful', data = {}) => ({
  success: true,
  message,
  data
});

export const buildError = (message = 'Error message') => ({
  success: false,
  message
});
