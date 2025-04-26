const mongoose = require("mongoose");

const transferSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  amount: { type: Number, required: true },
  status: {
    type: String,
    enum: ["waiting", "finished", "failed"],
    default: "waiting",
  },
  transferId: { type: String },
  result: { type: Object },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

export const transferModel =
  mongoose.models.Transfer || mongoose.model("Transfer", transferSchema);
