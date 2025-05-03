import { NextResponse } from "next/server";
import mongoConnect from "@/lib/mongoConnect";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { serverModel } from "@/models/server.model";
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
  try {
    // If ID is provided, get a single server
    if (serverId) {
      if (!mongoose.Types.ObjectId.isValid(serverId)) {
        return NextResponse.json(
          { message: "Invalid server ID format", data: null, error: true },
          { status: 400 }
        );
      }

      const server = await serverModel.findById(serverId);
      if (!server) {
        return NextResponse.json(
          { message: "Server not found", data: null, error: true },
          { status: 404 }
        );
      }

      return NextResponse.json({
        message: "Server fetched successfully",
        data: server,
        error: false,
      });
    }

    // Get all servers
    const servers = await serverModel.find().sort({ createdAt: -1 });

    return NextResponse.json({
      message: "Servers fetched successfully",
      data: servers,
      error: false,
    });
  } catch (error) {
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

    // Validate status enum if provided
    if (
      body.status &&
      !["online", "offline", "maintenance"].includes(body.status)
    ) {
      return NextResponse.json(
        {
          message:
            "Invalid status. Must be one of: online, offline, maintenance",
          data: null,
          error: true,
        },
        { status: 400 }
      );
    }

    // Create the new server
    const newServer = new serverModel({
      ...body,
      status: body.status || "offline", // Default to offline
      lastPing: new Date(),
    });

    await newServer.save();

    return NextResponse.json(
      {
        message: "Server created successfully",
        data: newServer,
        error: false,
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { message: "Unauthorized", data: null, error: true },
      { status: 401 }
    );
  }
}

async function handleUpdateServer(request) {
  const body = await request.json();
  const { id, ...updates } = body;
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

    // Validate status if it's being updated
    if (
      updates.status &&
      !["online", "offline", "maintenance"].includes(updates.status)
    ) {
      return NextResponse.json(
        {
          message:
            "Invalid status. Must be one of: online, offline, maintenance",
          data: null,
          error: true,
        },
        { status: 400 }
      );
    }

    const updatedServer = await serverModel.findByIdAndUpdate(
      id,
      { $set: updates },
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

    const deletedServer = await serverModel.findByIdAndDelete(serverId);

    if (!deletedServer) {
      return NextResponse.json(
        { message: "Server not found", data: null, error: true },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Server deleted successfully",
      data: { id: serverId },
      error: false,
    });
  } catch (error) {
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
