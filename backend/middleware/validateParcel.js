module.exports = (req, res, next) => {
  const { destinationCity, weightKg, serviceType } = req.body || {};
  const errors = [];
  if (typeof destinationCity !== 'string' || !destinationCity.trim()) errors.push('destinationCity is required');
  if (typeof weightKg !== 'number' || !Number.isFinite(weightKg)) errors.push('weightKg must be a number');
  if (serviceType !== undefined && !['standard', 'express'].includes(serviceType)) errors.push('Invalid serviceType');
  if (errors.length) return res.status(400).json({ success: false, message: errors.join(', ') });
  next();
};
