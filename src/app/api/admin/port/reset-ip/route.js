import { NextResponse } from "next/server";
import ProxySDK from "@/proxy-sdk";
import { serverModel } from "@/models/server.model";
import mongoConnect from "@/lib/mongoConnect";
import { modemModel } from "@/models/modem.model";
import { userModel } from "@/models/user.model";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";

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

export async function POST(request) {
  try {
    await mongoConnect();
    // Check authentication
    const authResult = await authenticateAdmin(request);

    if (!authResult.isValid) {
      return authResult; // Return the error response
    }

    // Parse request body
    const imei = await request.json();

    // Validate request parameters
    if (!imei) {
      return NextResponse.json({ error: "IMEI is required" }, { status: 400 });
    }

    const modem = await modemModel.findOne({ imei: imei });

    if (!modem) {
      return NextResponse.json({ error: "Modem not found" }, { status: 404 });
    }

    const server = await serverModel.findOne({ _id: modem.sourceServer });

    // Get auth configuration from environment variables
    const auth = {
      baseURL: server.url,
      username: server.username,
      password: server.password,
    };

    console.log(auth, imei);

    // Call the resetIP function
    const result = await ProxySDK.resetIP(auth, imei);

    // Handle the response
    if (result.error) {
      return NextResponse.json(
        { error: result.message, details: result.error },
        { status: 500 }
      );
    }

    console.log(result);

    return NextResponse.json({
      success: true,
      message: result.message,
      data: result.data,
    });
  } catch (error) {
    console.error("Error in reset IP route:", error);
    return NextResponse.json(
      { error: "Failed to reset IP", details: error.message },
      { status: 500 }
    );
  }
}
