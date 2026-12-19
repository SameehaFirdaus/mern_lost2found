const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Activity = require('../models/Activity');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'lost2found_super_secret_key';

router.post('/register', async (req, res) => {
  try {
    const { name, regNumber, password, role } = req.body;
    if (!name || !regNumber || !password) {
      return res.status(400).json({ error: 'All fields are required.' });
    }
    const existing = await User.findOne({ regNumber: regNumber.toUpperCase() });
    if (existing) {
      return res.status(400).json({ error: 'Registration number already exists.' });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      regNumber: regNumber.toUpperCase(),
      password: hashedPassword,
      role: role === 'admin' ? 'admin' : 'student',
    });

    await Activity.create({
      userReg: user.regNumber,
      action: 'REGISTER',
      details: `New ${user.role} account created`,
    });

    const token = jwt.sign(
      { id: user._id, regNumber: user.regNumber, role: user.role, name: user.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      token,
      user: { id: user._id, name: user.name, regNumber: user.regNumber, role: user.role },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { regNumber, password } = req.body;
    const user = await User.findOne({ regNumber: (regNumber || '').toUpperCase() });
    if (!user) return res.status(400).json({ error: 'Invalid credentials.' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ error: 'Invalid credentials.' });

    const token = jwt.sign(
      { id: user._id, regNumber: user.regNumber, role: user.role, name: user.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    await Activity.create({
      userReg: user.regNumber,
      action: 'LOGIN',
      details: `${user.name} logged in`,
    });

    res.json({
      token,
      user: { id: user._id, name: user.name, regNumber: user.regNumber, role: user.role },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;