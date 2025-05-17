import { NextResponse } from "next/server";
import mongoConnect from "@/lib/mongoConnect";
import { modemModel } from "@/models/modem.model";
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
    const { modemID, archieved } = body;

    if (!modemID) {
      return NextResponse.json(
        { message: "Modem ID is required", data: null, error: true },
        { status: 400 }
      );
    }

    const modem = await modemModel.findById(modemID);

    if (!modem) {
      return NextResponse.json(
        { message: "Modem not found", data: null, error: true },
        { status: 404 }
      );
    }

    modem.isArchived = archieved;
    await modem.save();

    return NextResponse.json({
      message: "Modem archived successfully",
      data: modem,
      error: false,
    });
  } catch (error) {
    console.error("Error archiving modem:", error);
    return NextResponse.json(
      { message: "Unauthorized", data: null, error: true },
      { status: 401 }
    );
  }
}
