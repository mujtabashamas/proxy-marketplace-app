import { NextResponse } from "next/server";
import mongoConnect from "@/lib/mongoConnect";
import { digitalProductModel } from "@/models/digital.product.model";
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
  const { isValid, userId } = await authenticateAdmin(request);

  if (!isValid) {
    return NextResponse.json(
      { message: "Unauthorized", data: null, error: true },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const { portID, archieved } = body;

    if (!portID) {
      return NextResponse.json(
        { message: "Port ID is required", data: null, error: true },
        { status: 400 }
      );
    }

    const port = await digitalProductModel.findById(portID);

    if (!port) {
      return NextResponse.json(
        { message: "Port not found", data: null, error: true },
        { status: 404 }
      );
    }

    port.isArchived = archieved;
    await port.save();

    return NextResponse.json({
      message: "Port archived successfully",
      data: port,
      error: false,
    });
  } catch (error) {
    console.error("Error archiving port:", error);
    return NextResponse.json(
      { message: "Unauthorized", data: null, error: true },
      { status: 401 }
    );
  }
}
