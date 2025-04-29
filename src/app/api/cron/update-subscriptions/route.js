import { transferModel } from "@/models/transfer.model";

import { getTransferStatus } from "@/lib/nowpayment.service";
import mongoConnect from "@/lib/mongoConnect";
import { userModel } from "@/models/user.model";
import { getNowPaymentsToken } from "@/lib/nowpayment.service";
import { NextResponse } from "next/server";

export async function GET(request) {
  try {
    await mongoConnect();

    const token = await getNowPaymentsToken();

    const transfers = await transferModel.find({
      status: "waiting",
    });

    for (const transfer of transfers) {
      const transferResp = await getTransferStatus(transfer.transferId, token);

      if (transferResp.status === "finished") {
        const user = await userModel.findById(transfer.userId);
        user.isSubscribed = true;
        user.subscriptionExpiryDate = new Date(
          new Date().getTime() + transfer.package.duration * 24 * 60 * 60 * 1000
        );
        user.transferId = null;
        await user.save();

        transfer.status = "finished";
        await transfer.save();
      }
    }
    NextResponse.json({
      message: "Subscription updated",
      data: {
        user,
      },
      error: false,
    });
  } catch (error) {
    return NextResponse.json(
      { message: "Internal Server Error", error: error },
      { status: 500 }
    );
  }
}
