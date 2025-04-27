const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  amount: { type: Number, required: true },
  status: {
    type: String,
    default: "pending",
  },
  currency: { type: String, required: true },
  orderId: { type: String },
  result: { type: Object },
  transferDone: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

export const paymentModel =
  mongoose.models.Payment || mongoose.model("Payment", paymentSchema);
