import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true },
    avatarUrl: { type: String, default: null },
    email: { type: String, unique: true, required: true },
    password: { type: String, required: true },
    resetCode: { type: String, default: null },
    resetCodeExpiry: { type: Date, default: null },
    // NowPayment related fields
    nowPaymentAccountId: { type: String, default: null },
    isSubscribed: { type: Boolean, default: false },
    subscriptionExpiryDate: { type: Date, default: null },
    balance: { type: Number, default: 0 },
    package: { type: Object, default: null },
    paymentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Payment",
      default: null,
    },
    transferId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Transfer",
      default: null,
    },
    isAdmin: { type: Boolean, default: false },
    digitalProducts: [
      {
        _id: { type: mongoose.Schema.Types.ObjectId, ref: "DigitalProduct" },
        price: { type: Number },
        tenure: { type: String, enum: ["day", "week", "month"] },
      },
    ],
  },
  { timestamps: true }
);

export const userModel =
  mongoose.models.User || mongoose.model("User", userSchema);
