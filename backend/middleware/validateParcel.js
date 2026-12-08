// Validates parcel body BEFORE touching the DB -> 400 on bad input
module.exports = function validateParcel(req, res, next) {
  const { destinationCity, weightKg, serviceType } = req.body;
  if (!destinationCity || !destinationCity.trim()) {
    return res.status(400).json({ success: false, message: 'destinationCity is required' });
  }
  if (typeof weightKg !== 'number' || isNaN(weightKg)) {
    return res.status(400).json({ success: false, message: 'weightKg must be a number' });
  }
  if (serviceType && !['standard', 'express'].includes(serviceType)) {
    return res.status(400).json({ success: false, message: 'serviceType must be standard or express' });
  }
  next();
};
