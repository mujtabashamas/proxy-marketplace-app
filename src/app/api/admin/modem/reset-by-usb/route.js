import { NextResponse } from "next/server";
import mongoConnect from "@/lib/mongoConnect";
import { resetModemByUsb } from "@/proxy-sdk/modules/modem";
import { modemModel } from "@/models/modem.model";
import { serverModel } from "@/models/server.model";

export async function POST(request) {
  try {
    await mongoConnect();

    // Get the IMEI from the request body
    const imei = await request.json();

    console.log(imei);

    if (!imei) {
      return NextResponse.json(
        { message: "IMEI is required", error: true },
        { status: 400 }
      );
    }

    const modem = await modemModel.findOne({ imei });

    if (!modem) {
      return NextResponse.json(
        { message: "Modem not found", error: true },
        { status: 404 }
      );
    }

    const serverConfig = await serverModel.findOne({
      _id: modem.sourceServer,
    });

    if (!serverConfig) {
      return NextResponse.json(
        { message: "Server not found", error: true },
        { status: 404 }
      );
    }
    // Call the SDK function to reset the modem
    const result = await resetModemByUsb(
      {
        baseURL: serverConfig.url,
        username: serverConfig.username,
        password: serverConfig.password,
      },
      imei
    );

    if (result.error) {
      return NextResponse.json(
        { message: result.message, error: true },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: "Modem reset successfully",
      data: result.data,
      error: false,
    });
  } catch (error) {
    console.error("Error resetting modem:", error);
    return NextResponse.json(
      { message: "Failed to reset modem", error: error.message || error },
      { status: 500 }
    );
  }
}
