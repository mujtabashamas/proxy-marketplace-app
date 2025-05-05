import { NextResponse } from "next/server";
import mongoConnect from "@/lib/mongoConnect";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

import { modemModel } from "@/models/modem.model";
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

// Handle GET request to retrieve modems
export async function GET(request) {
  try {
    await mongoConnect();
    const authResult = await authenticateAdmin(request);

    if (!authResult.isValid) {
      return authResult; // Return the error response
    }

    // Parse query parameters
    const { searchParams } = new URL(request.url);
    const serverId = searchParams.get("serverId");
    const search = searchParams.get("query");

    // Build query filter
    let filter = {};

    // Apply server ID filter if provided
    if (serverId) {
      filter.sourceServer = serverId;
    }

    // Apply search filter if provided
    if (search) {
      // Search in multiple fields with regex
      filter.$or = [
        { imei: { $regex: search, $options: "i" } },
        { nick: { $regex: search, $options: "i" } },
        { "modem_details.MODEL": { $regex: search, $options: "i" } },
      ];
    }

    const modems = await modemModel
      .find(filter)
      .sort({ createdAt: -1 })
      .populate("digitalProducts")
      .populate("sourceServer");

    if (!modems || modems.length === 0) {
      return NextResponse.json(
        { message: "No modems found", data: { modem: [] }, error: false },
        { status: 200 }
      );
    }

    return NextResponse.json({
      message: "Modems fetched successfully",
      data: {
        modem: modems,
      },
      error: false,
    });
  } catch (error) {
    console.error("Error fetching modems:", error);
    return NextResponse.json(
      {
        message: "Internal Server Error",
        data: null,
        error: error.message || "Unknown error occurred",
      },
      { status: 500 }
    );
  }
}
