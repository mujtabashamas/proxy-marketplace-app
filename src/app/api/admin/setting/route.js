import { NextResponse } from "next/server";
import { settingModel } from "@/models/setting.model";
import mongoConnect from "@/lib/mongoConnect";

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
  const { daily, weekly, monthly, uploadLimit, downloadLimit, quota } = body;
  if (daily !== undefined) setting.pricing.daily = daily;
  if (weekly !== undefined) setting.pricing.weekly = weekly;
  if (monthly !== undefined) setting.pricing.monthly = monthly;
  if (uploadLimit !== undefined)
    setting.defaultSettings.uploadLimit = uploadLimit;
  if (downloadLimit !== undefined)
    setting.defaultSettings.downloadLimit = downloadLimit;
  if (quota !== undefined) setting.defaultSettings.quota = quota;
  setting.syncAll = false;
  await setting.save();
  return NextResponse.json({
    error: false,
    data: {
      pricing: setting.pricing,
      defaultSettings: setting.defaultSettings,
    },
    message: "Settings updated successfully",
  });
}
