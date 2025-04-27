import { NextResponse } from "next/server";
import { userModel } from "@/models/user.model";
import mongoConnect from "@/lib/mongoConnect";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

export async function POST(request) {
  try {
    const cookieStore = await cookies();
    const auth_token = cookieStore.get("auth_token")?.value;
    const decoded = jwt.verify(auth_token, process.env.JWT_SECRET);

    if (!decoded) {
      return NextResponse.json(
        { message: "Unauthorized", data: null, error: "Unauthorized" },
        { status: 401 }
      );
    }

    await mongoConnect();
    const user = await userModel.findById(decoded.userId);
    if (!user) {
      return NextResponse.json(
        { message: "User not found", data: null, error: true },
        { status: 404 }
      );
    }

    user.paymentId = null;
    await user.save();

    return NextResponse.json({
      message: "User paymentId set to null successfully",
      data: { userId: user._id, paymentId: user.paymentId },
      error: false,
    });
  } catch (error) {
    console.error("Error setting paymentId to null:", error);
    return NextResponse.json(
      { message: "Internal server error", data: null, error: true },
      { status: 500 }
    );
  }
}