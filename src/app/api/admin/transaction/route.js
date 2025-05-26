import { NextResponse } from "next/server";
import { transactionModel } from "@/models/transaction.model";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import mongoConnect from "@/lib/mongoConnect";
import { userModel } from "@/models/user.model";

// Admin authentication middleware function
async function authenticateAdmin(request) {
  const cookieStore = await cookies();
  const auth_token = cookieStore.get("auth_token")?.value;

  if (!auth_token) {
    return NextResponse.json(
      { message: "Unauthorized: Missing token", data: null, error: true },
      { status: 401 }
    );
  }

  try {
    const decoded = jwt.verify(auth_token, process.env.JWT_SECRET);
    if (!decoded || !decoded.userId) {
      return NextResponse.json(
        { message: "Invalid token payload", data: null, error: true },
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

    if (!user.isAdmin) {
      return NextResponse.json(
        {
          message: "Access denied: Admin privileges required",
          data: null,
          error: true,
        },
        { status: 403 }
      );
    }

    return { userId: decoded.userId, isValid: true };
  } catch (error) {
    return NextResponse.json(
      {
        message: `Authentication failed: ${error.message}`,
        data: null,
        error: true,
      },
      { status: 401 }
    );
  }
}

export async function GET(req) {
  try {
    // Verify admin authentication
    const session = await authenticateAdmin(req);
    if (!session?.isValid) {
      return session;
    }

    // Get query parameters
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const status = searchParams.get("status");
    const type = searchParams.get("type");
    const userId = searchParams.get("userId");

    // Build the query
    const query = {};
    if (status) query.status = status;
    if (type) query.type = type;
    if (userId) query.userId = userId;

    // Calculate pagination
    const skip = (page - 1) * limit;

    // Fetch transactions with pagination and populate user and product details
    const transactions = await transactionModel
      .find(query)
      .populate("userId", "fullName email")
      // .populate("productId", "name")
      // .populate("digitalProductId", "portName")
      // .populate("serverId", "name")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    // Get total count for pagination
    const total = await transactionModel.countDocuments(query);
    const totalPages = Math.ceil(total / limit);

    return NextResponse.json({
      success: true,
      data: transactions,
      pagination: {
        total,
        page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    });
  } catch (error) {
    console.error("Error fetching transactions:", error);
    return NextResponse.json(
      { error: "Failed to fetch transactions", details: error.message },
      { status: 500 }
    );
  }
}
