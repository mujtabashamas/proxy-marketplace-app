import mongoConnect from "@/lib/mongoConnect";
import { userModel } from "@/models/user.model";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    await mongoConnect();

    const { fullName, email, password } = await request.json();

    const existing = await userModel.findOne({ email });
    if (existing) {
      return NextResponse.json(
        {
          data: null,
          message: null,
          error: "User already exists",
        },
        { status: 400 }
      );
    }

    const hashed = await bcrypt.hash(password, 10);
    const newUser = await userModel.create({
      fullName,
      email,
      password: hashed,
    });

    const token = jwt.sign({ userId: newUser._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    const response = NextResponse.json({
      data: {
        fullName: newUser.fullName,
        email: newUser.email,
        avatarUrl: newUser.avatarUrl,
        resetCode: newUser.resetCode,
        resetCodeExpiry: newUser.resetCodeExpiry,
        nowPaymentAccountId: newUser.nowPaymentAccountId,
        isSubscribed: newUser.isSubscribed,
        subscriptionExpiryDate: newUser.subscriptionExpiryDate,
        balance: newUser.balance,
        package: newUser.package,
        paymentId: newUser.paymentId,
        transferId: newUser.transferId,
        isAdmin: newUser.isAdmin,
        digitalProducts: newUser.digitalProducts,
      }, // token returned in response
      message: "Registered successfully",
      error: null,
    });

    // Set cookie directly on the response
    response.cookies.set({
      name: "auth_token",
      domain: process.env.NEXT_PUBLIC_ENVIROMENT === "dev" ? "localhost" : "vercel.app",
      value: token,
      httpOnly: true,
      secure: process.env.NEXT_PUBLIC_ENVIROMENT === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 days in seconds
    });

    return response;
  } catch (err) {
    console.error("[REGISTER ERROR]", err);
    return NextResponse.json(
      {
        data: null,
        message: null,
        error: "Internal Server Error",
      },
      { status: 500 }
    );
  }
}
