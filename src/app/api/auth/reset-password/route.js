import mongoConnect from "@/lib/mongoConnect";
import { userModel } from "@/models/user.model";
import bcrypt from "bcryptjs";

export async function POST(request) {
  try {
    await mongoConnect();
    const { resetCode, password, confirmPassword } = await request.json();

    const user = await userModel.findOne({ resetCode });
    if (!user) {
      return Response.json(
        { message: "User not found", data: null, error: "User not found" },
        { status: 404 }
      );
    }

    if (user.resetCodeExpiry && user.resetCodeExpiry < new Date()) {
      return Response.json(
        {
          message: "Reset code expired",
          data: null,
          error: "Reset code expired",
        },
        { status: 400 }
      );
    }

    if (password !== confirmPassword) {
      return Response.json(
        {
          message: "Passwords do not match",
          data: null,
          error: "Passwords do not match",
        },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    user.password = hashedPassword;
    user.resetCode = null;
    user.resetCodeExpiry = null;
    await user.save();

    return Response.json(
      { message: "Password updated successfully", data: null, error: null },
      { status: 200 }
    );
  } catch (err) {
    console.error("[RESET PASSWORD ERROR]", err);
    return Response.json(
      { message: "Server error", data: null, error: err.message },
      { status: 500 }
    );
  }
}
