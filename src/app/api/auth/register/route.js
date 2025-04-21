import { MongoConnect } from "@/lib/MongoConnect";
import { User } from "@/models/User.model";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { setAuthCookie } from "@/lib/apli-clients/auth";

export async function POST(request) {
  try {
    await MongoConnect();
    const { fullName, email, password } = await request.json();

    const existing = await User.findOne({ email });
    if (existing) {
      return Response.json({ error: "User already exists" }, { status: 400 });
    }

    const hashed = await bcrypt.hash(password, 10);
    const newUser = await User.create({ fullName, email, password: hashed });

    const token = jwt.sign({ userId: newUser._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });
    setAuthCookie(token);

    return Response.json({
      message: "Registered successfully",
      userId: newUser._id,
    });
  } catch (err) {
    console.error("[REGISTER ERROR]", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
