import mongoose from "mongoose";

const serverSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    url: { type: String, required: true },
    username: { type: String, required: true },
    password: { type: String, required: true },
    status: {
      type: String,
      enum: ["online", "offline", "maintenance"],
      default: "offline",
    },
    ipAddress: { type: String },
    location: { type: String },
    provider: { type: String },
    capacity: { type: Number },
    modems: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Modem",
      },
    ],
    notes: { type: String },
    lastPing: { type: Date },
    result: { type: String },
  },
  { timestamps: true }
);

export const serverModel =
  mongoose.models.Server || mongoose.model("Server", serverSchema);
