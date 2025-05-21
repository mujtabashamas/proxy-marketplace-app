import { NextResponse } from "next/server";
import mongoConnect from "@/lib/mongoConnect";
import { paymentModel } from "@/models/payment.model"; // Import payment model
import { userModel } from "@/models/user.model"; // Needed for auth check
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { transactionModel } from "@/models/transaction.model";

export async function GET(request) {
  let userId; // For logging in catch block

  try {
    // --- 1. Authentication ---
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

    // --- 2. Connect DB & Verify User Exists (Optional but good practice) ---
    await mongoConnect();
    // Optional: Check if user still exists in DB
    const userExists = await userModel.exists({ _id: userId });
    if (!userExists) {
      return NextResponse.json(
        { message: "User not found", data: null, error: "USER_NOT_FOUND" },
        { status: 404 }
      );
    }

    // --- 3. Fetch Finished Payments (Deposits) ---
    const deposits = await paymentModel
      .find({
        userId: userId, // Filter by the authenticated user's ID
        status: { $in: ["finished", "waiting"] }, // Filter by status 'finished'
      })
      .sort({ createdAt: -1 }); // Sort by newest first
    // --- Fetch Transactions ---
    const transactions = await transactionModel
      .find({ userId: userId })
      .sort({ createdAt: -1 })
      .populate("productId");
    // .select("-result -userId -amount -currency"); // Select fields to return, exclude sensitive/internal ones

    console.log(transactions);

    // --- 4. Return Response ---
    return NextResponse.json({
      message: "Deposit and transaction history fetched successfully",
      data: { deposits, transactions },
      error: false,
    });
  } catch (error) {
    console.error(
      `Error fetching deposits for user ID ${userId || "(unknown)"}:`,
      error
    );

    // Generic internal error
    return NextResponse.json(
      {
        message: "Internal Server Error",
        data: null,
        error: error.message || "An unknown error occurred",
      },
      { status: 500 }
    );
  }
}
