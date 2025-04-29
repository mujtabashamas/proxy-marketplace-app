import { NextResponse } from "next/server";
import mongoConnect from "@/lib/mongoConnect";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { digitalProductModel } from "@/models/digital.product.model";
import { userModel } from "@/models/user.model";

// Authentication middleware function
async function authenticateUser(request) {
  const cookieStore = await cookies();
  const auth_token = cookieStore.get("auth_token")?.value;

  if (!auth_token) {
    throw { status: 401, message: "Unauthorized: Missing token" };
  }

  try {
    const decoded = jwt.verify(auth_token, process.env.JWT_SECRET);
    if (!decoded || !decoded.userId) {
      throw { status: 401, message: "Invalid token payload" };
    }

    await mongoConnect();
    const user = await userModel.findById(decoded.userId);

    if (!user) {
      throw { status: 404, message: "User not found" };
    }

    return user;
  } catch (error) {
    if (error.status) throw error;
    throw { status: 401, message: `Authentication failed: ${error.message}` };
  }
}

export async function GET(request) {
  try {
    await mongoConnect();
    const user = await authenticateUser(request);

    const userProducts = await digitalProductModel
      .find({ _id: { $in: user.digitalProductsIds } })
      .sort({ createdAt: -1 });

    const allProducts = await digitalProductModel
      .find({ archived: false })
      .sort({ createdAt: -1 });

    return NextResponse.json({
      message: "digital products fetched successfully",
      data: { "All Products": allProducts, "User Products": userProducts },
      error: false,
    });
  } catch (error) {
    console.error("Error fetching digital products:", error);

    const status = error.status || 500;
    const message = error.message || "Unknown error occurred";

    return NextResponse.json({ message, error: true }, { status });
  }
}
