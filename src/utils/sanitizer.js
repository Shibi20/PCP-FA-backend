const cleanString = (value) =>
  typeof value === 'string'
    ? value.replace(/\s+/g, ' ').trim()
    : value;

export const sanitizeRecord = (record = {}) => {
  const sanitized = {};

  Object.entries(record || {}).forEach(([key, value]) => {
    if (value === null || value === undefined) {
      return;
    }

    sanitized[key] = cleanString(value);
  });

  return sanitized;
};
