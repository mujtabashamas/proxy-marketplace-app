import mongoose from "mongoose";

const settingSchema = new mongoose.Schema(
  {
    syncAll: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const settingModel =
  mongoose.models.Setting || mongoose.model("Setting", settingSchema);
