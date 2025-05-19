import { NextResponse } from "next/server";
import { settingModel } from "@/models/setting.model";
import { serverModel } from "@/models/server.model";
import mongoConnect from "@/lib/mongoConnect";
import { syncServerAll } from "@/lib/server.service";

export async function GET() {
  await mongoConnect();
  let setting = await settingModel.findOne();
  if (!setting) {
    setting = await settingModel.create({});
  }
  return NextResponse.json({
    error: false,
    data: {
      pricing: setting.pricing,
      defaultSettings: setting.defaultSettings,
    },
  });
}

export async function PATCH(request) {
  await mongoConnect();
  const body = await request.json();
  let setting = await settingModel.findOne();
  if (!setting) {
    setting = await settingModel.create({});
  }
  const {
    daily,
    weekly,
    monthly,
    uploadLimit,
    downloadLimit,
    quota,
    quotaType,
  } = body;
  // if (daily !== undefined) setting.pricing.daily = daily;
  // if (weekly !== undefined) setting.pricing.weekly = weekly;
  // if (monthly !== undefined) setting.pricing.monthly = monthly;
  if (uploadLimit !== undefined)
    setting.defaultSettings.uploadLimit = uploadLimit;
  if (downloadLimit !== undefined)
    setting.defaultSettings.downloadLimit = downloadLimit;
  if (quota !== undefined) setting.defaultSettings.quota = quota;
  if (quotaType !== undefined) setting.defaultSettings.quotaType = quotaType;
  setting.syncAll = false;
  await setting.save();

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
  return NextResponse.json({
    error: false,
    data: {
      pricing: setting.pricing,
      defaultSettings: setting.defaultSettings,
    },
    message: "Settings updated successfully",
  });
}
