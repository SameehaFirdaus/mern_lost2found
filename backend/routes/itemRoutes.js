const express = require('express');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const jwt = require('jsonwebtoken');
const Item = require('../models/Item');
const Activity = require('../models/Activity');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'lost2found_super_secret_key';

const uploadDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`);
  },
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

function auth(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Unauthorized. Please log in.' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token.' });
  }
}

function calculateMatchScore(a, b) {
  let score = 0;
  if (a.category === b.category) score += 35;
  if (a.location.toLowerCase() === b.location.toLowerCase()) score += 25;

  const wordsA = `${a.title} ${a.description}`.toLowerCase().split(/\W+/).filter((w) => w.length > 2);
  const wordsB = `${b.title} ${b.description}`.toLowerCase().split(/\W+/).filter((w) => w.length > 2);
  const setB = new Set(wordsB);
  const common = [...new Set(wordsA)].filter((w) => setB.has(w));
  if (wordsA.length > 0) {
    score += Math.min(40, Math.round((common.length / Math.max(1, wordsA.length)) * 80));
  }
  return Math.min(99, score);
}

router.get('/', async (req, res) => {
  try {
    const filter = {};
    if (req.query.type && ['lost', 'found'].includes(req.query.type)) filter.type = req.query.type;
    if (req.query.search) {
      const q = req.query.search;
      filter.$or = [
        { title: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
        { location: { $regex: q, $options: 'i' } },
      ];
    }
    const items = await Item.find(filter).sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/matches', async (_req, res) => {
  try {
    const lostItems = await Item.find({ type: 'lost', status: 'active' });
    const foundItems = await Item.find({ type: 'found', status: 'active' });
    const matches = [];

    for (const lost of lostItems) {
      for (const found of foundItems) {
        const confidence = calculateMatchScore(lost, found);
        if (confidence >= 35) {
          matches.push({ lost, found, confidence });
        }
      }
    }
    matches.sort((a, b) => b.confidence - a.confidence);
    res.json(matches);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/activity', async (_req, res) => {
  try {
    const logs = await Activity.find().sort({ createdAt: -1 }).limit(30);
    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', auth, upload.single('image'), async (req, res) => {
  try {
    const { type, title, description, category, location, date, contact } = req.body;
    if (!type || !title || !description || !location || !date) {
      return res.status(400).json({ error: 'Please fill all required fields.' });
    }
    const item = await Item.create({
      type,
      title,
      description,
      category: category || 'Other',
      location,
      date,
      contact: contact || '',
      image: req.file ? `/uploads/${req.file.filename}` : '',
      reportedBy: req.user.id,
      reporterName: req.user.name,
      reporterReg: req.user.regNumber,
    });

    await Activity.create({
      userReg: req.user.regNumber,
      action: `REPORT_${type.toUpperCase()}`,
      details: `Reported "${title}" at ${location}`,
    });

    res.status(201).json(item);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.patch('/:id/resolve', auth, async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ error: 'Item not found.' });
    if (req.user.role !== 'admin' && item.reportedBy.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized.' });
    }
    item.status = item.status === 'active' ? 'resolved' : 'active';
    await item.save();

    await Activity.create({
      userReg: req.user.regNumber,
      action: 'STATUS_UPDATE',
      details: `Marked "${item.title}" as ${item.status}`,
    });
    res.json(item);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ error: 'Item not found.' });
    if (req.user.role !== 'admin' && item.reportedBy.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized.' });
    }
    await Item.findByIdAndDelete(req.params.id);

    await Activity.create({
      userReg: req.user.regNumber,
      action: 'DELETE',
      details: `Deleted "${item.title}"`,
    });
    res.json({ message: 'Deleted successfully.' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;