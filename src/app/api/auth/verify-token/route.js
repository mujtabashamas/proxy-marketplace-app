import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { mongoConnect } from "@/lib/mongoConnect";
import { User } from "@/models/user.model";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const token = cookies().get("auth_token")?.value;

    if (!token) {
      return NextResponse.json(
        { message: "Unauthorized", data: null, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    await mongoConnect();

    const user = await User.findById(decoded.userId).select(
      "-password -resetCode -resetCodeExpiry"
    );
    if (!user) {
      return NextResponse.json(
        { message: "User not found", data: null, error: "Invalid token" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        message: "Token is valid",
        data: { user },
        error: null,
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("[VERIFY TOKEN ERROR]", err);
    return NextResponse.json(
      {
        message: "Invalid token",
        data: null,
        error: err.message,
      },
      { status: 401 }
    );
  }
}
