import { NextResponse } from "next/server";
import mongoConnect from "@/lib/mongoConnect";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { digitalProductModel } from "@/models/digital.product.model";
import { serverModel } from "@/models/server.model";
import { userModel } from "@/models/user.model";
import { modemModel } from "@/models/modem.model";
import ProxySDK from "@/proxy-sdk/index";
export async function POST(request) {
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
    const body = await request.json();
    const { id,IMEI,name, rotationTime } = body;
    console.log("\nRotation Time:", id,IMEI,name, rotationTime);

    const modem = await modemModel.findOne({ imei: IMEI });

    if (!modem) {
      return NextResponse.json(
        { message: "Modem not found", data: null, error: true },
        { status: 404 }
      );
    }

    const server = await serverModel.findById(modem.sourceServer);

    const auth = {
      baseURL: server.url,
      username: server.username,
      password: server.password,
    };

    const setRotationTime = await ProxySDK.setRotationTime(auth, IMEI,name, rotationTime);
    console.log("\nSet Rotation Time:", setRotationTime);

    const applyModem = await ProxySDK.applyModemSettings(auth, IMEI);
    console.log("\nApply Modem Settings:", applyModem);

    const updateProduct = await digitalProductModel.updateOne(
      { _id: id },
      { rotationEnabled: true,rotationIntervalMinutes: rotationTime }
    );

    return NextResponse.json({
      message: "Rotation timer set successfully",
      data: updateProduct,
      error: false,
    });
  } catch (error) {
    console.error("Error fetching products:", error);
    return NextResponse.json(
      { message: "Failed to fetch products", data: null, error: true },
      { status: 500 }
    );
  }
}