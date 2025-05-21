import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    digitalProductId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DigitalProduct",
    },
    type: { type: String, enum: ["purchase", "extend"], required: true },
    amount: { type: Number, required: true },
    currency: { type: String, default: "USD" },
    duration: { type: String, enum: ["day", "week", "month"], required: true },
    status: {
      type: String,
      enum: ["success", "failed", "pending"],
      default: "success",
    },
    assignedPort: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DigitalProduct",
    },
    serverId: { type: mongoose.Schema.Types.ObjectId, ref: "Server" },
    meta: { type: Object },
  },
  { timestamps: true }
);

export const transactionModel =
  mongoose.models.Transaction ||
  mongoose.model("Transaction", transactionSchema);
