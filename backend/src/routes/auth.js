import { Router } from 'express';
import jwt from 'jsonwebtoken';
import Customer from '../models/Customer.js';

const router = Router();

// POST /api/v1/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, phone, role } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'name, email and password are required.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }
    const exists = await Customer.findOne({ email });
    if (exists) return res.status(409).json({ message: 'An account with this email already exists.' });

    const allowedRole = ['agent', 'admin'].includes(role) ? role : 'customer';
    const customer = await Customer.create({ name, email, password, phone, role: allowedRole });

    const token = jwt.sign({ id: customer._id, role: customer.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({ token, customer: { name: customer.name, email: customer.email }, role: customer.role });
  } catch (err) {
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map(e => e.message);
      return res.status(400).json({ message: messages.join(' ') });
    }
    if (err.code === 11000) return res.status(409).json({ message: 'An account with this email already exists.' });
    res.status(500).json({ message: 'Server error. Please try again.' });
  }
});

// POST /api/v1/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password are required.' });

    // select: false on password — must explicitly request it
    const customer = await Customer.findOne({ email }).select('+password');
    if (!customer || !(await customer.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }
    const token = jwt.sign({ id: customer._id, role: customer.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, customer: { name: customer.name, email: customer.email }, role: customer.role });
  } catch (err) {
    res.status(500).json({ message: 'Server error. Please try again.' });
  }
});

export default router;
