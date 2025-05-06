import { NextResponse } from "next/server";
import mongoConnect from "@/lib/mongoConnect";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { modemModel } from "@/models/modem.model";
import { userModel } from "@/models/user.model";
import ProxySDK from "@/proxy-sdk";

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

// Handle POST request to reboot a modem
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
    if (targetImei) {
      const modem = await modemModel.findOne({ imei: targetImei });
      const server = await serverModel.findById(modem.sourceServer);

      const auth = {
        username: server.username,
        password: server.password,
        baseURL: server.url,
      };
      if (!modem) {
        return NextResponse.json(
          { message: "Modem not found", data: null, error: true },
          { status: 404 }
        );
      }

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

      // Call the SDK function to reboot the modem
      const rebootResult = await ProxySDK.rebootModem(auth, targetImei);

      // Update the modem in the database with the last reboot time
      if (!rebootResult.error) {
        await modemModel.findOneAndUpdate(
          { imei: targetImei },
          {
            $set: { lastReboot: new Date() },
          }
        );
      }

      // Return appropriate response based on the SDK result
      if (rebootResult.error) {
        return NextResponse.json(
          {
            message: rebootResult.message || "Failed to reboot modem",
            data: null,
            error: rebootResult.error,
          },
          { status: 500 }
        );
      }

      return NextResponse.json({
        message: rebootResult.message || "Modem reboot triggered successfully",
        data: rebootResult.data,
        error: false,
      });
    }
  } catch (error) {
    console.error("Error rebooting modem:", error);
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
