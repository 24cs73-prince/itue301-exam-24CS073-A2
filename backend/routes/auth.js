const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');

const router = express.Router();

// POST /api/v1/auth/register (public) - role is ALWAYS customer, client role ignored
router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;
    const hash = await bcrypt.hash(password, 10);
    const customer = await Customer.create({ name, email, password: hash, phone });
    res.status(201).json({
      success: true,
      customer: { id: customer._id, name: customer.name, email: customer.email, role: customer.role },
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/v1/auth/login -> JWT with id + role, expires in 1h
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    // password has select:false, so ask for it explicitly
    const customer = await Customer.findOne({ email }).select('+password');
    if (!customer) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
    const ok = await bcrypt.compare(password, customer.password);
    if (!ok) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
    const token = jwt.sign({ id: customer._id, role: customer.role }, process.env.JWT_SECRET, {
      expiresIn: '1h',
    });
    res.json({
      success: true,
      token,
      customer: { id: customer._id, name: customer.name, email: customer.email, role: customer.role },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
