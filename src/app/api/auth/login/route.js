import { MongoConnect } from "@/lib/MongoConnect";
import { User } from "@/models/User.model";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { setAuthCookie } from "@/lib/apli-clients/auth";

export async function POST(request) {
  await MongoConnect();
  const { email, password } = await request.json();

  const user = await User.findOne({ email });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return Response.json({ error: "Invalid credentials" }, { status: 401 });
  }

  const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
  setAuthCookie(token);

  return Response.json({ message: "Login successful" });
}
