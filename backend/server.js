require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const requestLogger = require('./middleware/requestLogger');
const authRoutes = require('./routes/auth');
const hubRoutes = require('./routes/hubs');
const parcelRoutes = require('./routes/parcels');
require('./listeners/notificationListener'); // register event listener once

const app = express();

// ORDER matters: logger -> json body -> routers -> 404 -> error handler
app.use(requestLogger);
app.use(cors());
app.use(express.json());

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/hubs', hubRoutes);
app.use('/api/v1/parcels', parcelRoutes);

// 404 handler for any unmatched route
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Global error handler (last). Never leak stack traces.
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  // Mongoose validation errors -> 400 with list of messages
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ success: false, message: messages.join(', ') });
  }
  // Duplicate key (unique index) -> 409
  if (err.code === 11000) {
    return res.status(409).json({ success: false, message: 'Duplicate value for a unique field' });
  }
  // Bad ObjectId etc -> 400
  if (err.name === 'CastError') {
    return res.status(400).json({ success: false, message: 'Invalid id format' });
  }
  res.status(err.status || 500).json({ success: false, message: err.message || 'Server error' });
});

const PORT = process.env.PORT || 5000;
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  });
