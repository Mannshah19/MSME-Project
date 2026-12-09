const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Server Error';

  if (err.name === 'CastError') { statusCode = 400; message = 'Invalid ID format'; }
  if (err.name === 'MulterError') {
    statusCode = 400;
    message = err.code === 'LIMIT_FILE_SIZE' ? 'Each file must be 10MB or smaller' : err.message;
  }
  if (err.message === 'Unexpected field') { statusCode = 400; message = 'Unsupported upload field'; }
  if (err.code === 11000) { statusCode = 400; message = `Duplicate value: ${Object.keys(err.keyValue).join(', ')} already exists`; }
  if (err.name === 'ValidationError') { statusCode = 400; message = Object.values(err.errors).map(e => e.message).join(', '); }

  res.status(statusCode).json({ success: false, message, ...(process.env.NODE_ENV === 'development' && { stack: err.stack }) });
};

const notFound = (req, res) => res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });

module.exports = { errorHandler, notFound };
