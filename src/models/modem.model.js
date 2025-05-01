import mongoose from "mongoose";

const modemSchema = new mongoose.Schema(
  {
    imei: { type: String, unique: true },
    nick: String,
    modem_details: Object,
    net_details: Object,
    proxy_creds: Object,
    android: Object,
    sourceServer: { type: mongoose.Schema.Types.ObjectId, ref: "Server" },
    proxies: { type: Array, default: [] },
  },
  { timestamps: true }
);

export const modemModel =
  mongoose.models.Modem || mongoose.model("Modem", modemSchema);
