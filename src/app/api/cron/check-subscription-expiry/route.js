import { NextResponse } from "next/server";
import { userModel } from "@/models/user.model";
import { mongoConnect } from "@/lib/mongoConnect";

export async function GET(request) {
  try {
    await mongoConnect();

    const users = await userModel.find({
      isSubscribed: true,
    });

    for (const user of users) {
      if (user.subscriptionExpiryDate < new Date()) {
        user.isSubscribed = false;
        user.subscriptionExpiryDate = null;
        user.package = null;
        await user.save();
      }
    }

    return NextResponse.json({
      message: "Subscription expiry checked",
      data: {
        users,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { message: "Internal Server Error", error: error },
      { status: 500 }
    );
  }
}
