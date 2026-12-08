const mongoose = require('mongoose');

const hubSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    city: { type: String, required: true },
    pincode: { type: String, required: true, match: /^\d{6}$/ }, // exactly 6 digits
    isOperational: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Hub', hubSchema);
