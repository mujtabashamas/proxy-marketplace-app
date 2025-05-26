import { NextResponse } from "next/server";
import mongoConnect from "@/lib/mongoConnect";
import { digitalProductModel } from "@/models/digital.product.model";
import { productModel } from "@/models/product.model";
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
    const authResult = await authenticateAdmin(request);

    if (!authResult.isValid) {
      return authResult; // Return the error response
    }

    const body = await request.json();
    const { portID, userId, assign = true, duration } = body;

    if (!portID) {
      return NextResponse.json(
        { message: "Port ID is required", data: null, error: true },
        { status: 400 }
      );
    }

    // Find the digital product (port)
    const port = await digitalProductModel.findOne({
      $or: [{ portID: portID }],
    });

    if (!port) {
      return NextResponse.json(
        { message: "Port not found", data: null, error: true },
        { status: 404 }
      );
    }

    // If assign is true, assign the port to the user
    if (assign && userId) {
      // Check if user exists
      const user = await userModel.findById(userId);
      if (!user) {
        return NextResponse.json(
          { message: "User not found", data: null, error: true },
          { status: 404 }
        );
      }

      // Check if the port is already assigned to another user
      if (port.userId && port.userId.toString() !== userId) {
        return NextResponse.json(
          {
            message: "Port is already assigned to another user",
            data: null,
            error: true,
          },
          { status: 400 }
        );
      }

      // Assign port to user
      port.userId = userId;
      let ms = 0;
      if (duration.type === "daily") ms = duration.value * 24 * 60 * 60 * 1000;
      else if (duration.type === "weekly")
        ms = duration.value * 7 * 24 * 60 * 60 * 1000;
      else if (duration.type === "monthly")
        ms = duration.value * 30 * 24 * 60 * 60 * 1000;
      port.expiry = new Date(Date.now() + ms);
      await port.save();

      console.log("port", duration);

      // Add port to user's digitalProducts array if not already there
      const portExists = user.digitalProducts.some(
        (productId) => productId.toString() === port._id
      );

      if (!portExists) {
        user.digitalProducts.push(port._id);
        user.assignedModems.push(port.modemId);
        user.isSubscribed = true;
        await user.save();
      }

      // Update the product model to add the port to the assignedPorts array
      const product = await productModel.findById(port.productId);
      if (product) {
        let tenure = `${duration.value} ${duration.type}`;
        let price = product.pricing?.[duration.type] || 0;
        product.assignedPorts.push({
          userId: user._id,
          price,
          tenure,
          portId: port._id,
        });
        product.availablePorts = Math.max(0, (product.availablePorts || 1) - 1);
        await product.save();
      }

      return NextResponse.json({
        message: "Port assigned to user successfully",
        data: {
          port,
          user: { _id: user._id, fullName: user.fullName, email: user.email },
        },
        error: false,
      });
    }
    // If assign is false or userId is not provided, unassign the port
    else {
      // If port is not assigned to any user, return success
      if (!port.userId) {
        return NextResponse.json({
          message: "Port is already unassigned",
          data: { port },
          error: false,
        });
      }

      // Get the user who currently has the port assigned
      const currentUserId = port.userId;
      const currentUser = await userModel.findById(currentUserId);

      // Unassign port from user
      port.userId = null;
      port.expiry = null;
      await port.save();

      // Remove port from user's digitalProducts array if user exists
      if (currentUser) {
        currentUser.digitalProducts = currentUser.digitalProducts.filter(
          (productId) => productId.toString() !== port._id.toString()
        );
        currentUser.assignedModems = currentUser.assignedModems.filter(
          (modemId) => modemId.toString() !== port.modemId.toString()
        );
        await currentUser.save();
      }

      // Update the product model to add the port to the assignedPorts array
      const product = await productModel.findById(port.productId);
      if (product) {
        product.assignedPorts = product.assignedPorts.filter(
          (assignedPort) =>
            assignedPort.portId.toString() !== port._id.toString()
        );
        product.availablePorts = Math.max(0, (product.availablePorts || 1) + 1);
        await product.save();
      }

      // digital product update
      const digitalProduct = await digitalProductModel.findById(port._id);
      if (digitalProduct) {
        digitalProduct.userId = null;
        digitalProduct.expiry = null;
        await digitalProduct.save();
      }

      return NextResponse.json({
        message: "Port unassigned successfully",
        data: { port },
        error: false,
      });
    }
  } catch (error) {
    console.error("Error assigning/unassigning port:", error);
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

// GET endpoint to retrieve assignment status and available ports/users
export async function GET(request) {
  try {
    await mongoConnect();
    const authResult = await authenticateAdmin(request);

    if (!authResult.isValid) {
      return authResult; // Return the error response
    }

    const { searchParams } = new URL(request.url);
    const portId = searchParams.get("portId");
    const userId = searchParams.get("userId");

    // If portId is provided, get assignment status for that port
    if (portId) {
      const port = await digitalProductModel.findOne({
        $or: [{ _id: portId }, { portID: portId }],
      });

      if (!port) {
        return NextResponse.json(
          { message: "Port not found", data: null, error: true },
          { status: 404 }
        );
      }

      // If port is assigned to a user, return user details
      if (port.userId) {
        const user = await userModel.findById(port.userId);
        return NextResponse.json({
          message: "Port assignment status retrieved",
          data: {
            port,
            assignedTo: user
              ? {
                  _id: user._id,
                  fullName: user.fullName,
                  email: user.email,
                }
              : null,
          },
          error: false,
        });
      } else {
        return NextResponse.json({
          message: "Port is not assigned to any user",
          data: { port, assignedTo: null },
          error: false,
        });
      }
    }
    // If userId is provided, get all ports assigned to that user
    else if (userId) {
      const user = await userModel.findById(userId);
      if (!user) {
        return NextResponse.json(
          { message: "User not found", data: null, error: true },
          { status: 404 }
        );
      }

      // Get all ports assigned to this user
      const assignedPorts = await digitalProductModel.find({ userId });

      return NextResponse.json({
        message: "User's assigned ports retrieved",
        data: {
          user: {
            _id: user._id,
            fullName: user.fullName,
            email: user.email,
          },
          assignedPorts,
        },
        error: false,
      });
    }
    // If no specific parameters, return lists of unassigned ports and users
    else {
      const unassignedPorts = await digitalProductModel.find({
        userId: null,
        status: "active",
      });

      const users = await userModel.find(
        { isAdmin: false },
        { _id: 1, fullName: 1, email: 1 }
      );

      return NextResponse.json({
        message: "Available ports and users retrieved",
        data: { unassignedPorts, users },
        error: false,
      });
    }
  } catch (error) {
    console.error("Error retrieving assignment information:", error);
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
