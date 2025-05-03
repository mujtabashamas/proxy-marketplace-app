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

// GET port information and stats
export async function GET(request) {
  try {
    await mongoConnect();
    const authResult = await authenticateAdmin(request);

    if (!authResult.isValid) {
      return authResult; // Return the error response
    }

    const { searchParams } = new URL(request.url);
    const portID = searchParams.get("portID");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");

    if (!portID) {
      return NextResponse.json(
        { message: "Port ID is required", data: null, error: true },
        { status: 400 }
      );
    }

    // Get all port information
    const ipRotationLog = await ProxySDK.getIPRotationLog(portID);
    let bandwidth;
    if (!startDate || !endDate) {
      bandwidth = await ProxySDK.getPortBandwidth(portID);
    } else {
      bandwidth = await ProxySDK.getPortBandwidth(portID, startDate, endDate);
    }
    const topHosts = await ProxySDK.getTopHosts(portID);

    // Get basic port info - find which modem has this port
    const modems = await modemModel.find({
      "proxies.portID": portID,
    });

    if (modems.length === 0) {
      return NextResponse.json(
        { message: "Port not found", data: null, error: true },
        { status: 404 }
      );
    }

    // Find the port in the modem's proxies array
    const modem = modems[0];
    const portInfo = modem.proxies.find((p) => p.portID === portID);

    const result = {
      message: "Port information retrieved successfully",
      data: {
        port: portInfo,
        modem: {
          _id: modem._id,
          imei: modem.imei,
          nick: modem.nick,
        },
        ipRotationLog: ipRotationLog.data,
        bandwidth: bandwidth.data,
        topHosts: topHosts.data,
      },
      error: null,
    };

    return NextResponse.json({
      message: result.message,
      data: result.data,
      error: false,
    });
  } catch (error) {
    console.error(`Error processing port request:`, error);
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

export async function POST(request) {
  try {
    await mongoConnect();
    const authResult = await authenticateAdmin(request);

    if (!authResult.isValid) {
      return authResult; // Return the error response
    }

    const body = await request.json();
    const {
      portID,
      IMEI,
      portName,
      http_port,
      socks_port,
      proxy_login,
      proxy_password,
    } = body;

    const portData = {
      portID,
      IMEI,
      portName,
      http_port,
      socks_port,
      proxy_login,
      proxy_password,
    };

    if (
      !portData.IMEI &&
      !portData.http_port &&
      !portData.portID &&
      portData.portName &&
      portData.proxy_login &&
      portData.proxy_password &&
      portData.socks_port
    ) {
      return NextResponse.json(
        {
          message:
            "portID, IMEI, portName, http_port, socks_port, proxy_login, proxy_password, is required",
          data: null,
          error: true,
        },
        { status: 400 }
      );
    }

    // Step 1: Store the port data
    const storeResult = await ProxySDK.storePort(portData);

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
    const applyResult = await ProxySDK.applyPortSettings(portData.portID);

    // Update modem in database to include this port
    const modem = await modemModel.findOne({ imei: portData.IMEI });
    if (modem) {
      // Check if this port already exists in the proxies array
      const portsResponse = await ProxySDK.listActivePorts();
      const proxies = portsResponse.data[portData.IMEI];

      // Update modem with the latest details from modemStatus
      await modemModel.findByIdAndUpdate(modem._id, {
        $set: {
          proxies,
        },
      });
    }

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

    return NextResponse.json({
      message: "Port created and settings applied successfully",
      data: {
        store: storeResult.data,
        apply: applyResult.data,
      },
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

// POST - Create new port or update settings
export async function PUT(request) {
  try {
    await mongoConnect();
    const authResult = await authenticateAdmin(request);

    if (!authResult.isValid) {
      return authResult; // Return the error response
    }

    const body = await request.json();
    const {
      portID,
      IMEI,
      portName,
      http_port,
      socks_port,
      proxy_login,
      proxy_password,
    } = body;

    const portData = {
      portID,
      IMEI,
      portName,
      http_port,
      socks_port,
      proxy_login,
      proxy_password,
    };

    if (
      !portData.IMEI &&
      !portData.http_port &&
      !portData.portID &&
      portData.portName &&
      portData.proxy_login &&
      portData.proxy_password &&
      portData.socks_port
    ) {
      return NextResponse.json(
        {
          message:
            "portID, IMEI, portName, http_port, socks_port, proxy_login, proxy_password, is required",
          data: null,
          error: true,
        },
        { status: 400 }
      );
    }

    // Step 1: Store the port data
    const storeResult = await ProxySDK.storePort(portData);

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
    const applyResult = await ProxySDK.applyPortSettings(portData.portID);

    // Update modem in database to include this port
    const modem = await modemModel.findOne({ imei: portData.IMEI });
    if (modem) {
      // Check if this port already exists in the proxies array
      const existingPortIndex = modem.proxies.findIndex(
        (p) => p.portID === portData.portID
      );

      if (existingPortIndex >= 0) {
        // Update existing port
        modem.proxies[existingPortIndex] = {
          ...modem.proxies[existingPortIndex],
          ...portData,
        };
      }

      // Update modem with the latest details from modemStatus
      await modemModel.findByIdAndUpdate(modem._id, {
        $set: {
          proxies: modem.proxies,
        },
      });
    }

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

    return NextResponse.json({
      message: "Port created and settings applied successfully",
      data: {
        store: storeResult.data,
        apply: applyResult.data,
      },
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

// DELETE - Remove port from modem (purge port)
export async function DELETE(request) {
  try {
    await mongoConnect();
    const authResult = await authenticateAdmin(request);

    if (!authResult.isValid) {
      return authResult; // Return the error response
    }

    const { searchParams } = new URL(request.url);
    const portID = searchParams.get("portID");

    if (!portID) {
      return NextResponse.json(
        { message: "Port ID is required", data: null, error: true },
        { status: 400 }
      );
    }

    // Purge the port
    const purgeResult = await ProxySDK.purgePort(portID);

    if (purgeResult.error) {
      return NextResponse.json(
        {
          message: purgeResult.message || "Failed to purge port",
          data: null,
          error: purgeResult.error,
        },
        { status: 500 }
      );
    }

    // Remove the port from the modem in the database
    const modems = await modemModel.find({
      "proxies.portID": portID,
    });

    if (modems.length > 0) {
      const modem = modems[0];
      const updatedProxies = modem.proxies.filter((p) => p.portID !== portID);

      await modemModel.findByIdAndUpdate(modem._id, {
        $set: { proxies: updatedProxies },
      });
    }

    return NextResponse.json({
      message: "Port deleted successfully",
      data: purgeResult.data,
      error: false,
    });
  } catch (error) {
    console.error("Error deleting port:", error);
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
