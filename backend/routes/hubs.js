const express = require('express');
const NodeCache = require('node-cache');
const Hub = require('../models/Hub');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();
const cache = new NodeCache(); // in-process cache
const CACHE_KEY = 'hubs:all';

// GET /api/v1/hubs (public, cached 60s, X-Cache header MISS/HIT)
router.get('/', async (req, res, next) => {
  try {
    const cached = cache.get(CACHE_KEY);
    if (cached) {
      res.set('X-Cache', 'HIT');
      return res.json({ success: true, hubs: cached });
    }
    const hubs = await Hub.find();
    cache.set(CACHE_KEY, hubs, 60); // TTL 60 seconds
    res.set('X-Cache', 'MISS');
    res.json({ success: true, hubs });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/v1/hubs/:id (agent only) - toggles isOperational, clears cache
router.patch('/:id', authGuard, authorize('agent'), async (req, res, next) => {
  try {
    const hub = await Hub.findById(req.params.id);
    if (!hub) {
      return res.status(404).json({ success: false, message: 'Hub not found' });
    }
    hub.isOperational = !hub.isOperational;
    await hub.save();
    cache.del(CACHE_KEY); // keep cache consistent
    res.json({ success: true, hub });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
