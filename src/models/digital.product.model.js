const mongoose = require("mongoose");
const { Schema } = mongoose;

const DigitalProductSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", default: null }, // null = unassigned
  modemId: { type: Schema.Types.ObjectId, ref: "Modem", default: null },
  serverId: { type: Schema.Types.ObjectId, ref: "Server", default: null },
  country: { type: String, required: true }, // USA, UK, etc.
  carrier: { type: String, required: true }, // T-Mobile, EE, etc.
  region: { type: String, required: true }, // State or city
  ipAddress: { type: String, required: true }, // IP or URL (e.g., example.com)
  portHttp: { type: Number, required: true }, // HTTP port (8xxx)
  portSocks5: { type: Number, required: true }, // SOCKS5 port (5xxx)
  username: { type: String, required: true },
  password: { type: String, required: true },
  proxyType: {
    type: String,
    enum: ["mobile", "residential", "datacenter"],
    required: true,
  }, // Type of proxy
  portID: { type: String },
  prices: {
    daily: { type: Number, default: 5 },
    weekly: { type: Number, default: 30 },
    monthly: { type: Number, default: 90 },
  }, // Pricing options in USD
  rotationEnabled: { type: Boolean, default: false },
  rotationIntervalMinutes: { type: Number, default: 0 }, // minutes
  expirationDate: { type: Date, required: true },
  bandwidthToday: { type: Number, default: 0 }, // MB
  bandwidthMonth: { type: Number, default: 0 }, // MB
  ipWhitelist: [{ type: String }], // list of whitelisted IPs
  status: {
    type: String,
    enum: ["active", "expired", "suspended"],
    default: "active",
  },
  archived: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

export const digitalProductModel =
  mongoose.models.DigitalProduct ||
  mongoose.model("DigitalProduct", DigitalProductSchema);
