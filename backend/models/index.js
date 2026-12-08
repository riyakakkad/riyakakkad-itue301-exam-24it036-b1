const { Schema, model } = require('mongoose');
const opts = { timestamps: true };
const ref = (name) => ({ type: Schema.Types.ObjectId, ref: name, required: true });
const customer = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true, match: /^\S+@\S+\.\S+$/ },
  password: { type: String, required: true, select: false },
  phone: String,
  role: { type: String, enum: ['customer', 'agent', 'admin'], default: 'customer' },
}, opts);
const hub = new Schema({
  name: { type: String, required: true },
  city: { type: String, required: true },
  pincode: { type: String, required: true, match: /^\d{6}$/ },
  isOperational: { type: Boolean, default: true },
}, opts);
const parcel = new Schema({
  trackingId: { type: String, required: true, unique: true },
  customerId: ref('Customer'),
  originHubId: ref('Hub'),
  destinationCity: { type: String, required: true, trim: true },
  weightKg: { type: Number, required: true, min: 0.1, max: 30 },
  serviceType: { type: String, enum: ['standard', 'express'], default: 'standard' },
  charge: { type: Number, min: 0 },
  status: { type: String, enum: ['booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'], default: 'booked' },
}, opts);
parcel.index({ customerId: 1, createdAt: -1 });
// third argument = exact collection name from the paper
module.exports = {
  Customer: model('Customer', customer, 'Customer'),
  Hub: model('Hub', hub, 'Hub'),
  Parcel: model('Parcel', parcel, 'Parcel'),
};
