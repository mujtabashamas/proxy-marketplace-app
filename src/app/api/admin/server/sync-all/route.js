import { NextResponse } from "next/server";
import { serverModel } from "@/models/server.model";
import mongoConnect from "@/lib/mongoConnect";
import { syncServerAll } from "@/lib/server.service";
import { settingModel } from "@/models/setting.model";
export async function GET() {
  try {
    await mongoConnect();

    // Find all servers
    const servers = await serverModel.find();

    // Process each server one by one
    const settings = await settingModel.findOne({});

    if (settings?.syncAll) {
      return NextResponse.json({
        message: "Server synchronization process completed",
        data: settings?.syncAll || false,
        error: false,
      });
    }

    for (const server of servers) {
      syncServerAll(server);
    }

    return NextResponse.json({
      message: "Server synchronization process completed",
      data: settings?.syncAll || false,
      error: false,
    });
  } catch (error) {
    console.error("Error in synchronization process:", error);
    return NextResponse.json(
      {
        data: null,
        message: "Error in synchronization process",
        error: error.message || "Unknown error",
      },
      { status: 500 }
    );
  }
}
