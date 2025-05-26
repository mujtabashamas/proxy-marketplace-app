import { NextResponse } from "next/server";
import mongoConnect from "@/lib/mongoConnect";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { digitalProductModel } from "@/models/digital.product.model";
import { userModel } from "@/models/user.model";
import { productModel } from "@/models/product.model";
import { serverModel } from "@/models/server.model";
import { modemModel } from "@/models/modem.model";

export async function GET(request) {
  try {
    const cookieStore = await cookies();
    const auth_token = cookieStore.get("auth_token")?.value;

    if (!auth_token) {
      return NextResponse.json(
        { message: "Unauthorized", data: null, error: true },
        { status: 401 }
      );
    }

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

    const userProducts = await digitalProductModel
      .find({
        _id: { $in: user.digitalProducts },
      })
      .populate("modemId")
      .populate("serverId")
      .populate("productId")
      .sort({ createdAt: -1 });

    const allProducts = await digitalProductModel
      .find({ userId: null, isListed: true })
      .populate("modemId")
      .populate("serverId");

    return NextResponse.json({
      message: "digital products fetched successfully",
      data: {
        UserProducts: userProducts,
        AllProducts: allProducts,
      },
      error: false,
    });
  } catch (error) {
    console.error("Error fetching digital products:", error);

    const status = error.status || 500;
    const message = error.message || "Unknown error occurred";

    return NextResponse.json({ message, data: null, error: true }, { status });
  }
}
