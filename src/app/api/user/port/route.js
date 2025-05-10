import { NextResponse } from "next/server";
import mongoConnect from "@/lib/mongoConnect";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { modemModel } from "@/models/modem.model";
import { serverModel } from "@/models/server.model";
import { userModel } from "@/models/user.model";
import { digitalProductModel } from "@/models/digital.product.model";
import ProxySDK from "@/proxy-sdk";

// Admin authentication middleware function
async function authenticateUser(request) {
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
    const authResult = await authenticateUser(request);

    if (!authResult.isValid) {
      return authResult; // Return the error response
    }

    await mongoConnect();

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
    const digitalProduct = await digitalProductModel.findOne({
      portID,
    });
    console.log(digitalProduct);

    if (digitalProduct && digitalProduct.length <= 0) {
      return NextResponse.json(
        { message: "No port found", data: null, error: true },
        { status: 400 }
      );
    }

    console.log(digitalProduct.serverId);
    const server = await serverModel.findById(digitalProduct.serverId);
    const auth = {
      username: server.username,
      password: server.password,
      baseURL: server.url,
    };
    // Get basic port info - find which modem has this port
    const modems = await modemModel.find({
      sourceServer: digitalProduct.serverId,
    });

    // Find the port in the modem's proxies array
    const modem = modems[0];

    // Get all port information
    const ipRotationLog = await ProxySDK.getIPRotationLog(auth, modem.imei);
    let bandwidth;
    if (!startDate || !endDate) {
      bandwidth = await ProxySDK.getPortBandwidth(auth, portID);
    } else {
      bandwidth = await ProxySDK.getPortBandwidth(
        auth,
        portID,
        startDate,
        endDate
      );
    }
    const topHosts = await ProxySDK.getTopHosts(auth, portID);

    if (modems.length === 0) {
      return NextResponse.json(
        { message: "Port not found", data: null, error: true },
        { status: 404 }
      );
    }

    const result = {
      message: "Port information retrieved successfully",
      data: {
        port: digitalProduct,
        modem: {
          _id: modem?._id,
          imei: modem?.imei,
          nick: modem?.nick,
        },
        ipRotationLog: ipRotationLog.data,
        bandwidth: bandwidth.data,
        topHosts: topHosts.data,
      },
      error: null,
    };

    console.log(result);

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
    const authResult = await authenticateUser(request);

    if (!authResult.isValid) {
      return authResult; // Return the error response
    }

    const body = await request.json();
    const {
      portID,
      IMEI,
      portName,
      proxy_login,
      proxy_password,
      http_port,
      socks_port,
      white_list,
    } = body;

    const portData = {
      portID,
      IMEI,
      portName,
      http_port,
      socks_port,
      proxy_login,
      proxy_password,
      white_list,
    };

    if (
      !portData.IMEI &&
      !portData.http_port &&
      !portData.portID &&
      !portData.portName &&
      !portData.proxy_login &&
      !portData.proxy_password &&
      !portData.socks_port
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

    console.log("portData", portData);

    const modem = await modemModel.findOne({ imei: portData.IMEI });
    const server = await serverModel.findById(modem.sourceServer);
    const auth = {
      username: server.username,
      password: server.password,
      baseURL: server.url,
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
    const applyResult = await ProxySDK.applyPortSettings(auth, portData.portID);

    // Instead of updating the modem document with proxies,
    // find or create a digital product for this port

    if (modem) {
      // Extract domain from server URL or use default

      console.log(modem);
      const server = await serverModel.findById(modem?.sourceServer);
      const domain = server?.url || "example.com";

      // Check if a digital product already exists for this port
      const existingProduct = await digitalProductModel.findOne({
        portID: portData.portID,
      });

      // Prepare digital product data
      const digitalProductData = {
        carrier: modem.modem_details?.provider || "Unknown",
        portID: portData.portID,
        ipAddress: domain,
        portHttp: parseInt(portData.http_port) || 0,
        portSocks5: parseInt(portData.socks_port) || 0,
        username: portData.proxy_login || "proxy",
        password: portData.proxy_password || "proxy",
        status: "active",
        modemId: modem._id,
        serverId: modem.sourceServer,
        portName: portData.portName,
        ipWhitelist: portData.white_list,
      };

      if (existingProduct) {
        // Update existing digital product
        await digitalProductModel.findByIdAndUpdate(existingProduct._id, {
          $set: digitalProductData,
        });
      } else {
        // Create new digital product
        return NextResponse.json(
          {
            message: "No port found",
            data: null,
            error: true,
          },
          { status: 400 }
        );
      }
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
