import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { MongoConnect } from "@/lib/MongoConnect";
import { User } from "@/models/User.model";

export async function GET() {
  try {
    const token = cookies().get("auth_token")?.value;

    if (!token) {
      return Response.json(
        { message: "Unauthorized", data: null, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    await MongoConnect();

    const user = await User.findById(decoded.userId).select(
      "-password -resetCode -resetCodeExpiry"
    );
    if (!user) {
      return Response.json(
        { message: "User not found", data: null, error: "Invalid token" },
        { status: 404 }
      );
    }

    return Response.json(
      {
        message: "Token is valid",
        data: { user },
        error: null,
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("[VERIFY TOKEN ERROR]", err);
    return Response.json(
      {
        message: "Invalid token",
        data: null,
        error: err.message,
      },
      { status: 401 }
    );
  }
}
