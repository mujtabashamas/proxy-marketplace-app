const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  amount: { type: Number, required: true },
  status: {
    type: String,
    enum: ["pending", "finished", "failed", "expired"],
    default: "pending",
  },
  currency: { type: String, required: true },
  orderId: { type: String },
  result: { type: Object },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

export const paymentModel =
  mongoose.models.Payment || mongoose.model("Payment", paymentSchema);
