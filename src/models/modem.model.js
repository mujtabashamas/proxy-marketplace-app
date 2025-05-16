import mongoose from "mongoose";

const modemSchema = new mongoose.Schema(
  {
    imei: { type: String, unique: true },
    nick: String,
    modem_details: Object,
    net_details: Object,
    proxy_creds: Object,
    android: Object,
    result: Object,
    sourceServer: { type: mongoose.Schema.Types.ObjectId, ref: "Server" },
    digitalProducts: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: "DigitalProduct",
      default: [],
    },
    isArchived: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const modemModel =
  mongoose.models.Modem || mongoose.model("Modem", modemSchema);
