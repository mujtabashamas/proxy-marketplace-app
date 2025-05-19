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
    for (const server of servers) {
      try {
        // Use the syncServerAll function to process each server
        // This will handle updating server status internally
        await syncServerAll(server);
      } catch (error) {
        console.error(`Error processing server ${server.name}:`, error);
        // Update server status to failed if there's an error
        await serverModel.findByIdAndUpdate(server._id, {
          $set: {
            status: "Failed",
            failedReason: error.message || "Unknown error",
          },
        });
      }
    }

    const syncAll = await settingModel.findOne({ syncAll: true });

    return NextResponse.json({
      message: "Server synchronization process completed",
      data: syncAll?.syncAll || false,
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
