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
import { settingModel } from "@/models/setting.model";
import { productModel } from "@/models/product.model";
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
    const portID = searchParams.get("portId");
    const serverId = searchParams.get("serverId");
    const modemId = searchParams.get("modemId");
    const userId = searchParams.get("userId");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const searchQuery = searchParams.get("query");

    // If a specific port is requested
    if (portID) {
      // Get all port information
      const port = await digitalProductModel
        .findOne({
          portID: portID,
        })
        .populate("userId");
      const modem = await modemModel.findById(port.modemId);
      const server = await serverModel.findById(port.serverId);
      const auth = {
        username: server.username,
        password: server.password,
        baseURL: server.url,
      };
      const ipRotationLog = await ProxySDK.getIPRotationLog(auth, modem.imei);
      console.log(ipRotationLog);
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

      if (!port) {
        return NextResponse.json(
          { message: "Port not found", data: null, error: true },
          { status: 404 }
        );
      }

      const result = {
        message: "Port information retrieved successfully",
        data: {
          port: port,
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
    }
    // Search ports by modemID
    else if (modemId) {
      if (!mongoose.Types.ObjectId.isValid(modemId)) {
        return NextResponse.json(
          { message: "Invalid modem ID format", data: null, error: true },
          { status: 400 }
        );
      }

      const modem = await modemModel.findById(modemId);

      if (!modem) {
        return NextResponse.json(
          { message: "Modem not found", data: null, error: true },
          { status: 404 }
        );
      }

      // Find the digital products linked to this modem
      const digitalProducts = await digitalProductModel
        .find({
          modemId: modemId,
        })
        .populate("userId");

      return NextResponse.json({
        message: "Ports fetched successfully",
        data: {
          ports: digitalProducts,
          modems: [modem],
        },
        error: false,
      });
    }
    // Search ports by serverID
    else if (serverId) {
      if (!mongoose.Types.ObjectId.isValid(serverId)) {
        return NextResponse.json(
          { message: "Invalid server ID format", data: null, error: true },
          { status: 400 }
        );
      }

      // Find the digital products linked to this server
      const digitalProducts = await digitalProductModel
        .find({
          serverId: serverId,
        })
        .populate("userId");

      const modems = await modemModel.find({
        sourceServer: serverId,
      });

      return NextResponse.json({
        message: "Ports fetched successfully",
        data: {
          ports: digitalProducts,
          modems: modems,
        },
        error: false,
      });
    }
    // Search digital products by text query
    else if (searchQuery) {
      // Create a search query for multiple fields
      const query = {
        $or: [
          { portName: { $regex: searchQuery, $options: "i" } },
          { carrier: { $regex: searchQuery, $options: "i" } },
          // { country: { $regex: searchQuery, $options: "i" } },
          // { region: { $regex: searchQuery, $options: "i" } },
          { ipAddress: { $regex: searchQuery, $options: "i" } },
          { username: { $regex: searchQuery, $options: "i" } },
        ],
      };

      const digitalProducts = await digitalProductModel
        .find({
          ...query,
        })
        .populate("userId");
      const modems = await modemModel.find({
        sourceServer: {
          $in: digitalProducts.map((product) => product.serverId),
        },
      });

      return NextResponse.json({
        message: "Digital products found",
        data: {
          ports: digitalProducts,
          modems: modems,
        },
        error: false,
      });
    }
    // Search ports by userID
    else if (userId) {
      const ports = await digitalProductModel
        .find({ userId: userId })
        .populate("userId");
      const modems = await modemModel.find();

      return NextResponse.json({
        message: "Ports fetched successfully",
        data: {
          ports: ports,
          modems: modems,
        },
        error: false,
      });
    }
    // No search parameter provided
    else {
      const ports = await digitalProductModel.find({}).populate("userId");
      const modems = await modemModel.find({
        sourceServer: {
          $in: ports.map((product) => product.serverId),
        },
      });

      return NextResponse.json({
        message: "Ports fetched successfully",
        data: {
          ports: ports,
          modems: modems,
        },
        error: false,
      });
    }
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
    let {
      portID,
      IMEI,
      // portName,
      http_port,
      socks_port,
      proxy_login,
      proxy_password,
    } = body;

    // Generate unique credentials if not provided
    async function generateUnique(field, generator, model, dbField) {
      let value,
        exists,
        attempts = 0;
      do {
        value = generator();
        exists = await model.findOne({ [dbField]: value });
        attempts++;
      } while (exists && attempts < 10);
      return value;
    }

    if (!portID) {
      portID = await generateUnique(
        "portID",
        () => `XENPORT_${Math.floor(100 + Math.random() * 900)}`,
        digitalProductModel,
        "portID"
      );
    }
    if (!proxy_login) {
      proxy_login = await generateUnique(
        "proxy_login",
        () => {
          // Generate a more random username with letters and numbers
          const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
          const length = 8 + Math.floor(Math.random() * 4); // 8-11 characters
          let username = 'user_';
          for (let i = 0; i < length; i++) {
            username += chars.charAt(Math.floor(Math.random() * chars.length));
          }
          return username;
        },
        digitalProductModel,
        "username"
      );
    }
    if (!proxy_password) {
      proxy_password = await generateUnique(
        "proxy_password",
        () => {
          // Generate a strong random password with mixed case, numbers and special chars
          const upperChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
          const lowerChars = 'abcdefghijklmnopqrstuvwxyz';
          const numbers = '0123456789';
          const specialChars = '!@#$%^&*()-_=+[]{}|;:,.<>?';
          const allChars = upperChars + lowerChars + numbers + specialChars;
          
          const length = 12 + Math.floor(Math.random() * 4); // 12-15 characters
          let password = '';
          
          // Ensure at least one of each type
          password += upperChars.charAt(Math.floor(Math.random() * upperChars.length));
          password += lowerChars.charAt(Math.floor(Math.random() * lowerChars.length));
          password += numbers.charAt(Math.floor(Math.random() * numbers.length));
          password += specialChars.charAt(Math.floor(Math.random() * specialChars.length));
          
          // Fill the rest randomly
          for (let i = 4; i < length; i++) {
            password += allChars.charAt(Math.floor(Math.random() * allChars.length));
          }
          
          // Shuffle the password characters
          return password.split('').sort(() => 0.5 - Math.random()).join('');
        },
        digitalProductModel,
        "password"
      );
    }
    if (!http_port) {
      http_port = await generateUnique(
        "http_port",
        () => Math.floor(8001 + Math.random() * (8999 - 8001 + 1)),
        digitalProductModel,
        "portHttp"
      );
    }
    if (!socks_port) {
      socks_port = await generateUnique(
        "socks_port",
        () => Math.floor(5001 + Math.random() * (5999 - 5001 + 1)),
        digitalProductModel,
        "portSocks5"
      );
    }

    // Check if a digital product already exists for this port
    const existingProduct = await digitalProductModel.findOne({
      portID: portID,
    });

    const setting = await settingModel.findOne({});

    const portData = {
      portID,
      IMEI,
      portName: portID,
      http_port,
      socks_port,
      proxy_login,
      proxy_password,
      PROXY_VALID_BEFORE: body?.PROXY_VALID_BEFORE || null,
      bandlimin:
        body?.bandlimin ||
        existingProduct?.bandlimin ||
        setting.defaultSettings.downloadLimit ||
        0,
      bandlimout:
        body?.bandlimout ||
        existingProduct?.bandlimout ||
        setting.defaultSettings.uploadLimit ||
        0,
      QUOTA_TYPE:
        body?.QUOTA_TYPE ||
        existingProduct?.QUOTA_TYPE ||
        setting.defaultSettings.quotaType ||
        "daily",
      bw_quota:
        body?.bw_quota ||
        existingProduct?.bw_quota ||
        setting.defaultSettings.quota ||
        0,
      OS: body?.OS || existingProduct?.OS || "",
      white_list: body?.white_list || [],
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

    const modem = await modemModel.findOne({ imei: portData.IMEI });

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

    // Step 1: Store the port data
    const storeResult = await ProxySDK.storePort(auth, portData);

    console.log(portData, auth, storeResult);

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
      const domain = server?.url || "example.com";

      // Prepare digital product data
      const digitalProductData = {
        portUID:
          existingProduct?.portUID ||
          `XenPort_${randomUUID().replace(/-/g, "").slice(0, 5)}`,
        carrier: modem.modem_details?.provider || "Unknown",
        portID: portData.portID,
        ipAddress: domain,
        portHttp: parseInt(portData.http_port) || existingProduct.portHttp,
        portSocks5: parseInt(portData.socks_port) || existingProduct.portSocks5,
        username: portData.proxy_login || existingProduct.username,
        password: portData.proxy_password || existingProduct.password,
        status: "active",
        modemId: modem._id,
        serverId: modem.sourceServer,
        portName: portData.portName,
        expirationDate:
          portData?.PROXY_VALID_BEFORE ||
          existingProduct?.expirationDate ||
          null,
        bandwidthlimin: portData?.bandlimin || existingProduct?.bandlimin || 0,
        bandwidthlimout:
          portData?.bandlimout || existingProduct?.bandlimout || 0,
        quotaType:
          portData?.QUOTA_TYPE || existingProduct?.QUOTA_TYPE || "daily",
        bw_quota: portData?.bw_quota || existingProduct?.bw_quota || 0,
        ipWhitelist: portData?.white_list || existingProduct?.ipWhitelist || [],
        OS: portData?.OS || existingProduct?.OS || "",
        isListed:
          body?.isListed === "off"
            ? false
            : body?.isListed === "on"
            ? true
            : existingProduct?.isListed,
      };

      console.log("this is digitalProductData :", digitalProductData);

      if (existingProduct) {
        // Update existing digital product
        await digitalProductModel.findByIdAndUpdate(existingProduct._id, {
          $set: digitalProductData,
        });
        if (body.isListed === "on") {
          const product = await productModel.findById(
            existingProduct.productId
          );
          if (product) {
            await productModel.findByIdAndUpdate(existingProduct.productId, {
              $set: {
                availablePorts: product.availablePorts + 1,
              },
            });
          }
        } else {
          const product = await productModel.findById(
            existingProduct.productId
          );
          if (product) {
            await productModel.findByIdAndUpdate(existingProduct.productId, {
              $set: {
                availablePorts: product.availablePorts - 1,
              },
            });
          }
        }
      } else {
        // Create new digital product
        const newDigitalProduct = await digitalProductModel.create(
          digitalProductData
        );
        await modemModel.findByIdAndUpdate(modem._id, {
          $push: { digitalProducts: newDigitalProduct._id },
        });
        await serverModel.findByIdAndUpdate(modem.sourceServer, {
          $push: { digitalProducts: newDigitalProduct._id },
        });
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

    const port = await digitalProductModel.findOne({
      portID: portID,
    });

    const server = await serverModel.findById(port.serverId);

    const auth = {
      username: server.username,
      password: server.password,
      baseURL: server.url,
    };

    // Purge the port
    const purgeResult = await ProxySDK.purgePort(auth, portID);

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
    const modems = await modemModel.findById(port.modemId);

    if (port) {
      await digitalProductModel.findByIdAndDelete(port._id);
    }

    await modemModel.findByIdAndUpdate(modems._id, {
      $pull: { digitalProducts: port._id },
    });

    await serverModel.findByIdAndUpdate(modems.sourceServer, {
      $pull: { digitalProducts: port._id },
    });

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
