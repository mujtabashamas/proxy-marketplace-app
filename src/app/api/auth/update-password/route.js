import { NextResponse } from "next/server";
import mongoConnect from "@/lib/mongoConnect";
import { userModel } from "@/models/user.model";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

const SALT_ROUNDS = 10;

export async function PATCH(request) {
  let userId;

  try {
    const cookieStore = await cookies();
    const auth_token = cookieStore.get("auth_token")?.value;

    if (!auth_token) {
      return NextResponse.json(
        {
          message: "Unauthorized: Missing token",
          data: null,
          error: "MISSING_TOKEN",
        },
        { status: 401 }
      );
    }

    let decoded;
    try {
      decoded = jwt.verify(auth_token, process.env.JWT_SECRET);
    } catch (jwtError) {
      console.error("JWT Verification Error:", jwtError.message);
      return NextResponse.json(
        {
          message: `Unauthorized: ${jwtError.message}`,
          data: null,
          error: "INVALID_TOKEN",
        },
        { status: 401 }
      );
    }

    if (!decoded || !decoded.userId) {
      return NextResponse.json(
        {
          message: "Unauthorized: Invalid token payload",
          data: null,
          error: "INVALID_PAYLOAD",
        },
        { status: 401 }
      );
    }

    userId = decoded.userId;

    const { currentPassword, newPassword, newPasswordConfirm } =
      await request.json();

    if (!currentPassword || !newPassword || !newPasswordConfirm) {
      return NextResponse.json(
        {
          message:
            "Missing required fields (currentPassword, newPassword, newPasswordConfirm)",
        },
        { status: 400 }
      );
    }

    await mongoConnect();
    const user = await userModel.findById(userId);
    if (!user) {
      return NextResponse.json(
        { message: "User not found", data: null, error: "USER_NOT_FOUND" },
        { status: 404 }
      );
    }

    const isCurrentPasswordValid = await bcrypt.compare(
      currentPassword,
      user.password
    );
    if (!isCurrentPasswordValid) {
      return NextResponse.json(
        {
          message: "Incorrect current password",
          data: null,
          error: "INCORRECT_PASSWORD",
        },
        { status: 401 }
      );
    }

    if (newPassword !== newPasswordConfirm) {
      return NextResponse.json(
        {
          message: "New passwords do not match",
          data: null,
          error: "PASSWORD_MISMATCH",
        },
        { status: 400 }
      );
    }

    if (newPassword.length < 6) {
      return NextResponse.json(
        {
          message: "New password must be at least 6 characters long",
          data: null,
          error: "PASSWORD_TOO_SHORT",
        },
        { status: 400 }
      );
    }

    if (currentPassword === newPassword) {
      return NextResponse.json(
        {
          message: "New password cannot be the same as the current password",
          data: null,
          error: "PASSWORD_SAME_AS_CURRENT",
        },
        { status: 400 }
      );
    }

    const hashedNewPassword = await bcrypt.hash(newPassword, SALT_ROUNDS);

    user.password = hashedNewPassword;
    await user.save();

    return NextResponse.json({
      message: "Password updated successfully",
      data: null,
      error: false,
    });
  } catch (error) {
    if (error instanceof SyntaxError && error.message.includes("JSON")) {
      return NextResponse.json(
        {
          message: "Bad Request: Invalid JSON format",
          data: null,
          error: error.message,
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        message: "Internal Server Error",
        error: error.message || "An unknown error occurred",
      },
      { status: 500 }
    );
  }
}
