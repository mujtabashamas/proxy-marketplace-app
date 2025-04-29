import { NextResponse } from "next/server";
import mongoConnect from "@/lib/mongoConnect";
import { userModel } from "@/models/user.model";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

// Basic email format validation regex
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function PATCH(request) {
  let userId; // Define userId here to be accessible in catch block if needed

  try {
    const cookieStore = await cookies();
    const auth_token = cookieStore.get("auth_token")?.value;

    if (!auth_token) {
      return NextResponse.json(
        { message: "Unauthorized: Missing token", error: "MISSING_TOKEN" },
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
          error: "INVALID_TOKEN",
        },
        { status: 401 }
      );
    }

    if (!decoded || !decoded.userId) {
      return NextResponse.json(
        {
          message: "Unauthorized: Invalid token payload",
          error: "INVALID_PAYLOAD",
        },
        { status: 401 }
      );
    }

    userId = decoded.userId; // Assign userId

    await mongoConnect();
    const currentUser = await userModel.findById(userId); // Fetch current user data
    if (!currentUser) {
      return NextResponse.json(
        {
          message: "User associated with token not found",
          error: "USER_NOT_FOUND",
        },
        { status: 404 } // Or 401
      );
    }

    // --- Get Update Data ---
    const { fullName, avatarUrl, email } = await request.json();

    // --- Prepare & Validate Update Object ---
    const updateData = {};

    // Validate and add fullName
    if (fullName !== undefined) {
      if (typeof fullName !== "string" || fullName.trim() === "") {
        return NextResponse.json(
          { message: "Full name cannot be empty" },
          { status: 400 }
        );
      }
      updateData.fullName = fullName.trim();
    }

    // Validate and add avatarUrl
    if (avatarUrl !== undefined) {
      // Optional: Add more robust URL validation
      if (typeof avatarUrl !== "string") {
        return NextResponse.json(
          { message: "Avatar URL must be a string" },
          { status: 400 }
        );
      }
      updateData.avatarUrl = avatarUrl; // Store as is, or trim if needed
    }

    // Validate and add email
    if (email !== undefined) {
      const trimmedEmail = email.trim().toLowerCase(); // Normalize email
      if (!emailRegex.test(trimmedEmail)) {
        return NextResponse.json(
          { message: "Invalid email format" },
          { status: 400 }
        );
      }
      // Check if email is different from current and if it already exists
      if (trimmedEmail !== currentUser.email) {
        const existingUser = await userModel.findOne({ email: trimmedEmail });
        if (existingUser) {
          return NextResponse.json(
            { message: "Email address is already in use" },
            { status: 409 }
          ); // 409 Conflict
        }
        updateData.email = trimmedEmail;
      }
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { message: "No fields provided for update or no changes detected" },
        { status: 400 }
      );
    }

    const updatedUser = await userModel
      .findByIdAndUpdate(
        userId,
        { $set: updateData },
        { new: true, runValidators: true }
      )
      .select(
        "fullName email avatarUrl isSubscribed subscriptionExpiryDate balance createdAt updatedAt" // Ensure email is selected
      );

    return NextResponse.json({
      message: "Profile updated successfully",
      data: updatedUser,
      error: false,
    });
  } catch (error) {
    console.error(
      `Error updating profile for user ID ${userId || "(unknown)"}:`,
      error
    );
    // Generic internal error
    return NextResponse.json(
      {
        message: "Internal Server Error",
        error: error.message || "An unknown error occurred",
      },
      { status: 500 }
    );
  }
}
