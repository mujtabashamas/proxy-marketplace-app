import { NextResponse } from "next/server";
import mongoConnect from "@/lib/mongoConnect";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { modemModel } from "@/models/modem.model";
import { userModel } from "@/models/user.model";
import ProxySDK from "@/proxy-sdk";
import { serverModel } from "@/models/server.model";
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

// Handle POST request to apply settings to a modem
export async function POST(request) {
  try {
    await mongoConnect();
    const authResult = await authenticateAdmin(request);

    if (!authResult.isValid) {
      return authResult; // Return the error response
    }

    const body = await request.json();
    const { imei } = body;

    // If modemId is provided but not imei, fetch the modem to get the imei
    let targetImei = imei;

    // Validate that we have an IMEI to work with
    if (!targetImei) {
      return NextResponse.json(
        {
          message: "IMEI is required",
          data: null,
          error: true,
        },
        { status: 400 }
      );
    }

    const modem = await modemModel.findOne({ imei: targetImei });
    if (!modem) {
      return NextResponse.json(
        { message: "Modem not found", data: null, error: true },
        { status: 404 }
      );
    }

    const server = await serverModel.findById(modem.sourceServer);

    const auth = {
      username: server.username,
      password: server.password,
      baseURL: server.url,
    };

    // Call the SDK function to apply settings to the modem
    const result = await ProxySDK.applyModemSettings(auth, targetImei);

    // Return appropriate response based on the SDK result
    if (result.error) {
      return NextResponse.json(
        {
          message: result.message || "Failed to apply modem settings",
          data: null,
          error: result.error,
        },
        { status: 500 }
      );
    }

    // Fetch the latest modem status after applying settings
    const modemStatusResult = await ProxySDK.getModemStatus(auth, targetImei);

    if (!modemStatusResult.error && modemStatusResult.data) {
      // Update the modem in the database with all the latest data
      await modemModel.findOneAndUpdate(
        { imei: targetImei },
        {
          $set: {
            modem_details: modemStatusResult.data.modem_details || {},
            net_details: modemStatusResult.data.net_details || {},
            proxy_creds: modemStatusResult.data.proxy_creds || {},
            android: modemStatusResult.data.android || {},
            lastAppliedSettings: new Date(),
          },
        }
      );
    } else {
      // Just update the timestamp if we couldn't get full status
      await modemModel.findOneAndUpdate(
        { imei: targetImei },
        {
          $set: { lastAppliedSettings: new Date() },
        }
      );
    }

    return NextResponse.json({
      message: result.message || "Modem settings applied successfully",
      data: {
        settingsResult: result.data,
        modemStatus: modemStatusResult.data || null,
      },
      error: false,
    });
  } catch (error) {
    console.error("Error applying modem settings:", error);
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
