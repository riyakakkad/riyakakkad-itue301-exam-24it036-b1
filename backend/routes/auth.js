const router = require('express').Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { Customer } = require('../models');
const fail = (res, status, message) => res.status(status).json({ success: false, message });
router.post('/register', async (req, res) => {
  const { name, email, password, phone } = req.body || {}; // role is ignored
  if (typeof password !== 'string' || password.length < 6) return fail(res, 400, 'Password must be at least 6 characters');
  const user = await Customer.create({ name, email, phone, password: await bcrypt.hash(password, 10) });
  res.status(201).json({ success: true, customer: { id: user._id, name: user.name, email: user.email, role: user.role } });
});
router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string') return fail(res, 400, 'Email and password are required');
  const user = await Customer.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await bcrypt.compare(password, user.password))) return fail(res, 401, 'Invalid email or password');
  const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
  res.json({ success: true, token, role: user.role, customer: { id: user._id, name: user.name, email: user.email } });
});
module.exports = router;
