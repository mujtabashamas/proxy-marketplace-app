const mongoose = require('mongoose');

const transferSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true },
  package: { type: Object, required: true },
  status: {
    type: String,
    enum: ['waiting', 'finished', 'failed'],
    default: 'waiting'
  },
  transactionId: { type: String }, // External transfer ID from payment system
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  
});

export const transferModel = mongoose.models.Transfer || mongoose.model('Transfer', transferSchema);
