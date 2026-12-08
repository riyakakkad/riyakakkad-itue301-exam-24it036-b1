const router = require('express').Router();
const { Parcel, Hub, Customer } = require('../models');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');
const parcelEvents = require('../events/parcelEvents');
const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];
const fail = (res, status, message) => res.status(status).json({ success: false, message });

router.post('/', authGuard, authorize('customer'), validateParcel, async (req, res) => {
  const { originHubId, destinationCity, weightKg, serviceType = 'standard' } = req.body;
  const hub = await Hub.findById(originHubId);
  if (!hub || !hub.isOperational) return fail(res, 400, 'Origin hub does not exist or is not operational');
  const charge = Math.round((50 + 20 * weightKg) * (serviceType === 'express' ? 1.5 : 1));
  const trackingId = `SP${Date.now()}${Math.floor(1000 + Math.random() * 9000)}`;
  const customer = await Customer.findById(req.user.id);
  const parcel = await Parcel.create({ trackingId, customerId: req.user.id, originHubId, destinationCity, weightKg, serviceType, charge });
  res.status(201).json({ success: true, parcel });
  parcelEvents.emit('parcel-booked', { trackingId, destinationCity: parcel.destinationCity, email: customer?.email });
});
router.get('/my', authGuard, authorize('customer'), async (req, res) => {
  const parcels = await Parcel.find({ customerId: req.user.id }).sort({ createdAt: -1 }).populate('originHubId', 'name city');
  res.json({ success: true, parcels });
});
router.patch('/:id/cancel', authGuard, async (req, res) => {
  const parcel = await Parcel.findById(req.params.id);
  if (!parcel) return fail(res, 404, 'Parcel not found');
  if (String(parcel.customerId) !== req.user.id) return fail(res, 403, 'You can cancel only your own parcel');
  if (parcel.status !== 'booked') return fail(res, 400, 'Only booked parcels can be cancelled');
  parcel.status = 'cancelled';
  await parcel.save();
  res.json({ success: true, parcel });
});
router.patch('/:id/status', authGuard, authorize('agent'), async (req, res) => {
  const parcel = await Parcel.findById(req.params.id);
  if (!parcel) return fail(res, 404, 'Parcel not found');
  const current = FLOW.indexOf(parcel.status);
  const next = FLOW.indexOf(req.body?.status);
  if (current === -1 || next !== current + 1) return fail(res, 400, 'Invalid status move');
  // match old status so two agents cannot overwrite each other
  const updated = await Parcel.findOneAndUpdate({ _id: parcel._id, status: parcel.status }, { status: FLOW[next] }, { new: true });
  if (!updated) return fail(res, 409, 'Parcel was already updated');
  res.json({ success: true, parcel: updated });
});
module.exports = router;
