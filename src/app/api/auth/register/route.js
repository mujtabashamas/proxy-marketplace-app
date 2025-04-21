import { mongoConnect } from "@/lib/mongoConnect";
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

    return NextResponse.json({
      data: "Registered successfully", // token returned in response
      message: "Registered successfully",
      error: null,
    });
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
