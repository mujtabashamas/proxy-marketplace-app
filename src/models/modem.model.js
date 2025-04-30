import mongoose from "mongoose";

const modemSchema = new mongoose.Schema(
  {
    nick: { type: String, required: true },
    imei: { type: String, required: true, unique: true },
    status: {
      type: String,
      enum: ["active", "inactive", "error"],
      default: "inactive",
    },
    ipAddress: { type: String },
    port: { type: Number },
    server: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Server",
    },
    model: { type: String },
    iccid: { type: String },
    provider: { type: String },
    bandwidthUsage: { type: Number, default: 0 },
    lastReboot: { type: Date },
    lastIpChange: { type: Date },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    settings: { type: Object, default: {} },
    result: { type: String },
  },
  { timestamps: true }
);

export const modemModel =
  mongoose.models.Modem || mongoose.model("Modem", modemSchema);
