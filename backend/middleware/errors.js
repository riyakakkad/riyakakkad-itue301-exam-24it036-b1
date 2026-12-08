const notFound = (req, res) => res.status(404).json({ success: false, message: 'Route not found' });
// Express 5 forwards async errors here automatically
const errorHandler = (err, req, res, next) => {
  let status = err.status || 500;
  let message = status < 500 ? err.message : 'Internal server error';
  if (err.name === 'ValidationError') { status = 400; message = Object.values(err.errors).map((e) => e.message); }
  else if (err.name === 'CastError') { status = 400; message = `Invalid ${err.path}`; }
  else if (err.code === 11000) { status = 409; message = `${Object.keys(err.keyValue)[0]} already exists`; }
  if (status === 500) console.error(err.message);
  res.status(status).json({ success: false, message });
};
module.exports = { notFound, errorHandler };
