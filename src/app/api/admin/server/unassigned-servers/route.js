import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import mongoConnect from "@/lib/mongoConnect";
import { userModel } from "@/models/user.model";
import { serverModel } from "@/models/server.model";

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

export async function GET(request) {
  const { message, data, error } = await authenticateAdmin(request);

  if (error) {
    return NextResponse.json({ message, data, error }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const searchQuery = searchParams.get("query");

  try {
    await mongoConnect();

    const servers = await serverModel.find({
      productId: null,
    });

    console.log("This is servers", servers);

    return NextResponse.json(
      { message, data: servers, error: false },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { message: error.message, data: null, error: true },
      { status: 500 }
    );
  }
}
