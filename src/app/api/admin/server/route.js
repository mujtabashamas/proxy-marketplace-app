import { NextResponse } from "next/server";
import mongoConnect from "@/lib/mongoConnect";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { serverModel } from "@/models/server.model";
import { userModel } from "@/models/user.model";
import { digitalProductModel } from "@/models/digital.product.model";
import { modemModel } from "@/models/modem.model";
import { syncServerAll } from "@/lib/server.service";
import { settingModel } from "@/models/setting.model";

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
          message: "Unauthorized: User is not an admin",
          data: null,
          error: true,
        },
        { status: 401 }
      );
    }

    return {
      message: "Authorized",
      data: { userId: decoded.userId },
      error: false,
    };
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

// CRUD handler functions for servers
async function handleGetServers(request) {
  const { searchParams } = new URL(request.url);
  const serverId = searchParams.get("id");
  const searchQuery = searchParams.get("query");
  try {
    // If ID is provided, get a single server
    if (serverId) {
      if (!mongoose.Types.ObjectId.isValid(serverId)) {
        return NextResponse.json(
          { message: "Invalid server ID format", data: null, error: true },
          { status: 400 }
        );
      }

      const server = await serverModel
        .findById(serverId)
        .populate("modems")
        .populate("digitalProducts");
      if (!server) {
        return NextResponse.json(
          { message: "Server not found", data: null, error: true },
          { status: 404 }
        );
      }

      // Enrich server with counts
      const enrichedServer = {
        ...server.toObject(),
        modemCount: server.modems ? server.modems.length : 0,
        digitalProductCount: server.digitalProducts
          ? server.digitalProducts.length
          : 0,
      };

      return NextResponse.json({
        message: "Server fetched successfully",
        data: enrichedServer,
        error: false,
      });
    }

    // Build query for searching
    let query = {};
    if (searchQuery) {
      query = {
        $or: [
          { name: { $regex: searchQuery, $options: "i" } },
          { url: { $regex: searchQuery, $options: "i" } },
          { username: { $regex: searchQuery, $options: "i" } },
        ],
      };
    }

    // Get servers with optional search filter
    const servers = await serverModel
      .find(query)
      .sort({ createdAt: -1 })
      .populate("modems")
      .populate("digitalProducts");

    // Prepare summary
    let totalServers = servers.length;
    let totalModems = 0;
    let totalDigitalProducts = 0;

    const enrichedServers = servers.map((server) => {
      const modemCount = server.modems ? server.modems.length : 0;
      const digitalProductCount = server.digitalProducts
        ? server.digitalProducts.length
        : 0;
      totalModems += modemCount;
      totalDigitalProducts += digitalProductCount;
      return {
        ...server.toObject(),
        modemCount,
        digitalProductCount,
      };
    });

    const summary = {
      totalServers,
      totalModems,
      totalDigitalProducts,
    };

    const syncAll = await settingModel.findOne({ syncAll: true });

    return NextResponse.json({
      message: "Servers fetched successfully",
      data: enrichedServers,
      summary,
      syncAll: syncAll?.syncAll || false,
      error: false,
    });
  } catch (error) {
    console.error("Error fetching servers:", error);
    return NextResponse.json(
      { message: "Unauthorized", data: null, error: true },
      { status: 401 }
    );
  }
}

async function handleCreateServer(request) {
  const body = await request.json();
  try {
    // Basic validation
    const requiredFields = ["name", "url", "username", "password"];

    const missingFields = requiredFields.filter(
      (field) => !body.hasOwnProperty(field)
    );

    if (missingFields.length > 0) {
      return NextResponse.json(
        {
          message: `Missing required fields: ${missingFields.join(", ")}`,
          data: null,
          error: true,
        },
        { status: 400 }
      );
    }

    // Check if the server URL is live/working before saving
    // try {
    //   const controller = new AbortController();
    //   const timeout = setTimeout(() => controller.abort(), 5000);
    //   const basicAuth =
    //     "Basic " +
    //     Buffer.from(`${body.username}:${body.password}`).toString("base64");
    //   const res = await fetch(body.url, {
    //     method: "GET",
    //     signal: controller.signal,
    //     headers: {
    //       Authorization: basicAuth,
    //     },
    //   });

    //   clearTimeout(timeout);
    //   if (!res.ok) {
    //     return NextResponse.json(
    //       {
    //         message: `Server URL is not reachable (status: ${res.status})`,
    //         data: null,
    //         error: true,
    //       },
    //       { status: 400 }
    //     );
    //   }
    // } catch (err) {
    //   console.error("Fetch error:", err);
    //   return NextResponse.json(
    //     {
    //       message: `Server URL is not reachable or timed out: ${err.message}`,
    //       data: null,
    //       error: true,
    //     },
    //     { status: 400 }
    //   );
    // }

    // Create the new server
    const newServer = new serverModel({
      ...body,
      lastPing: new Date(),
    });

    await newServer.save();
    console.log(newServer);

    syncServerAll(newServer);

    return NextResponse.json(
      {
        message: "Server created successfully",
        data: newServer,
        error: false,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating server:", error);
    return NextResponse.json(
      { message: "Unauthorized", data: null, error: true },
      { status: 401 }
    );
  }
}

async function handleUpdateServer(request) {
  const body = await request.json();
  const { id, ...updates } = body;
  // Only allow name, username, and password to be updated
  const allowedFields = ["name", "url", "username", "password"];
  const filteredUpdates = {};
  for (const key of allowedFields) {
    if (updates[key] !== undefined) filteredUpdates[key] = updates[key];
  }
  try {
    if (!id) {
      return NextResponse.json(
        {
          message: "Server ID is required for update",
          data: null,
          error: true,
        },
        { status: 400 }
      );
    }

    const updatedServer = await serverModel.findByIdAndUpdate(
      id,
      { $set: filteredUpdates },
      { new: true, runValidators: true }
    );

    if (!updatedServer) {
      return NextResponse.json(
        { message: "Server not found", data: null, error: true },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Server updated successfully",
      data: updatedServer,
      error: false,
    });
  } catch (error) {
    console.error("Error updating server:", error);
    return NextResponse.json(
      { message: "Unauthorized", data: null, error: true },
      { status: 401 }
    );
  }
}

async function handleDeleteServer(request) {
  const { searchParams } = new URL(request.url);
  const serverId = searchParams.get("id");
  try {
    if (!serverId) {
      return NextResponse.json(
        {
          message: "Server ID is required for deletion",
          data: null,
          error: true,
        },
        { status: 400 }
      );
    }

    // Find the server and its associated modems/products
    const server = await serverModel.findById(serverId);
    if (!server) {
      return NextResponse.json(
        { message: "Server not found", data: null, error: true },
        { status: 404 }
      );
    }

    // Delete all modems linked to this server
    if (Array.isArray(server.modems) && server.modems.length > 0) {
      await modemModel.deleteMany({ _id: { $in: server.modems } });
    }
    // Delete all digital products linked to this server
    if (
      Array.isArray(server.digitalProducts) &&
      server.digitalProducts.length > 0
    ) {
      await digitalProductModel.deleteMany({
        _id: { $in: server.digitalProducts },
      });
    }

    // Finally, delete the server itself
    await serverModel.findByIdAndDelete(serverId);

    return NextResponse.json({
      message:
        "Server and all associated modems and ports deleted successfully",
      data: { id: serverId },
      error: false,
    });
  } catch (error) {
    console.error("Error in server handler:", error);
    return NextResponse.json(
      { message: "Unauthorized", data: null, error: true },
      { status: 401 }
    );
  }
}

export async function GET(request) {
  try {
    await mongoConnect();
    await authenticateAdmin(request);

    return await handleGetServers(request);
  } catch (error) {
    console.error("Error in server handler:", error);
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
    await authenticateAdmin(request);

    return await handleCreateServer(request);
  } catch (error) {
    console.error("Error in server handler:", error);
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

export async function PUT(request) {
  try {
    await mongoConnect();
    await authenticateAdmin(request);

    return await handleUpdateServer(request);
  } catch (error) {
    console.error("Error in server handler:", error);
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

export async function DELETE(request) {
  try {
    await mongoConnect();
    await authenticateAdmin(request);

    return await handleDeleteServer(request);
  } catch (error) {
    console.error("Error in server handler:", error);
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
