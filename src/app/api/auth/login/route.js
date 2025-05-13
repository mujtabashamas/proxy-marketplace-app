import mongoConnect from "@/lib/mongoConnect";
import { userModel } from "@/models/user.model";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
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
      data: {
        fullName: user.fullName,
        email: user.email,
        avatarUrl: user.avatarUrl,
        resetCode: user.resetCode,
        resetCodeExpiry: user.resetCodeExpiry,
        nowPaymentAccountId: user.nowPaymentAccountId,
        isSubscribed: user.isSubscribed,
        subscriptionExpiryDate: user.subscriptionExpiryDate,
        balance: user.balance,
        package: user.package,
        paymentId: user.paymentId,
        transferId: user.transferId,
        isAdmin: user.isAdmin,
        digitalProducts: user.digitalProducts,
      },
      message: "Login successful",
      error: null,
    });

    const cookieStore = await cookies()
    cookieStore.set('auth_token', token, {
      domain:
        process.env.NEXT_PUBLIC_ENVIROMENT.includes("prod") ? "proxymarket-app-gilt.vercel.app" : "localhost",
      httpOnly: true,
      path: '/',
      secure: process.env.NEXT_PUBLIC_ENVIROMENT.includes("prod"),
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 1 week
    })

    // Set cookie directly on the response
    // response.cookies.set({
    //   name: "auth_token",
    //   domain: process.env.NEXT_PUBLIC_ENVIROMENT === "dev" ? "localhost" : "vercel.app",
    //   value: token,
    //   httpOnly: true,
    //   secure: process.env.NEXT_PUBLIC_ENVIROMENT === "production",
    //   sameSite: "lax",
    //   path: "/",
    //   maxAge: 60 * 60 * 24 * 7, // 7 days in seconds
    // });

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
