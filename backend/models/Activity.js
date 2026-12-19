const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema(
  {
    userReg: { type: String, required: true },
    action: { type: String, required: true },
    details: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Activity', activitySchema);