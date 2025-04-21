import mongoose from "mongoose";

let isConnected = false;

export const MongoConnect = async () => {
  if (isConnected) {
    console.log("✅ MongoDB already connected.");
    return;
  }

  const uri = process.env.MONGODB_URI;

  if (!uri) throw new Error("❌ MONGODB_URI is not defined");

  try {
    const db = await mongoose.connect(uri); // No extra options needed
    isConnected = db.connections[0].readyState;
    console.log("✅ MongoDB connected.");
  } catch (err) {
    console.error("❌ MongoDB connection error:", err);
    throw err;
  }
};
