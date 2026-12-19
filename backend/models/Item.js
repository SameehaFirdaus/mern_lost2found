const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['lost', 'found'], required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['Electronics', 'ID/Cards', 'Keys', 'Bag/Wallet', 'Books', 'Other'],
      default: 'Other',
    },
    location: { type: String, required: true, trim: true },
    date: { type: String, required: true },
    contact: { type: String, default: '' },
    image: { type: String, default: '' },
    status: { type: String, enum: ['active', 'resolved'], default: 'active' },
    reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    reporterName: { type: String, required: true },
    reporterReg: { type: String, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Item', itemSchema);