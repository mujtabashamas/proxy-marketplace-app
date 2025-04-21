import { mongoConnect } from "@/lib/mongoConnect";
import { userModel } from "@/models/user.model";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    await mongoConnect();

    const { email, password } = await request.json();
    const user = await userModel.findOne({ email });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return NextResponse.json(
        {
          data: null,
          message: null,
          error: "Invalid credentials",
        },
        { status: 401 }
      );
    }

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    const response = NextResponse.json({
      data: "Login successful",
      message: "Login successful",
      error: null,
    });

    response.cookies.set("auth_token", token, {
      domain:
        process.env.NEXT_ENVIRONMENT === "dev" ? "localhost" : "example.com",
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return response;
  } catch (err) {
    console.error("[LOGIN ERROR]", err);
    return NextResponse.json(
      {
        data: null,
        message: null,
        error: "Server error",
      },
      { status: 500 }
    );
  }
}
