import { NextResponse } from "next/server";
import mongoConnect from "@/lib/mongoConnect";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { modemModel } from "@/models/modem.model";
import { userModel } from "@/models/user.model";
import ProxySDK from "@/proxy-sdk";
import { serverModel } from "@/models/server.model";
import { digitalProductModel } from "@/models/digital.product.model";
import { randomUUID } from "crypto";
import crypto from "crypto";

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
    const authResult = await authenticateAdmin(request);

    if (!authResult.isValid) {
      return authResult; // Return the error response
    }

    const body = await request.json();
    let { bandlimin, bandlimout, bw_quota, QUOTA_TYPE, assignedServers } = body;

    const server = await serverModel.findById(assignedServers);

    if (!server) {
      return NextResponse.json(
        { message: "Server not found", data: null, error: true },
        { status: 404 }
      );
    }

    const auth = {
      username: server.username,
      password: server.password,
      baseURL: server.url,
    };

    const updatePorts = await digitalProductModel.find({
      serverId: server._id,
    });

    for (const port of updatePorts) {
      port.bandwidthlimin = bandlimin;
      port.bandwidthlimout = bandlimout;
      port.bw_quota = bw_quota;
      port.quotaType = QUOTA_TYPE;
      await port.save();

      const modem = await modemModel.findById(port.modemId);

      const portData = {
        portID: port.portID,
        IMEI: modem.imei,
        portName: port.portName,
        http_port: port.portHttp,
        socks_port: port.portSocks5,
        proxy_login: port.username,
        proxy_password: port.password,
        bandlimin: body?.bandlimin || 0,
        bandlimout: body?.bandlimout || 0,
        QUOTA_TYPE: body?.QUOTA_TYPE || "daily",
        bw_quota: body?.bw_quota || 0,
      };

      // Step 1: Store the port data
      const storeResult = await ProxySDK.storePort(auth, portData);

      if (storeResult.error) {
        return NextResponse.json(
          {
            message: storeResult.message || "Failed to store port",
            data: null,
            error: storeResult.error,
          },
          { status: 500 }
        );
      }
      // Step 2: Apply settings to the port
      const applyResult = await ProxySDK.applyPortSettings(
        auth,
        portData.portID
      );

      if (applyResult.error) {
        return NextResponse.json({
          message: "Port data stored but settings could not be applied",
          data: {
            store: storeResult.data,
            apply: null,
          },
          error: applyResult.error,
        });
      }
    }

    return NextResponse.json({
      message: "Port created and settings applied successfully",
      data: null,
      error: false,
    });
  } catch (error) {
    console.error("Error creating/updating port:", error);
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
