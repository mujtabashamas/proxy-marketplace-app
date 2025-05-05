import { NextResponse } from "next/server";
import { transferModel } from "@/models/transfer.model";
import { userModel } from "@/models/user.model";
import jwt from "jsonwebtoken";
import mongoConnect from "@/lib/mongoConnect";
import { cookies } from "next/headers";
import {
  getNowPaymentsToken,
  getTransferStatus,
} from "@/lib/nowpayment.service";

// Handle GET requests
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

    const transfer = await transferModel.findById(user.transferId);

    if (!transfer) {
      return NextResponse.json(
        { message: "Transfer not found", data: null, error: true },
        { status: 404 }
      );
    }

    const transferId = transfer.result?.id;
    // Get a specific transfer status

    // Get NOW Payments token
    const token = await getNowPaymentsToken();
    if (token.error) {
      return NextResponse.json(
        { message: "Payment service unavailable", data: null, error: true },
        { status: 503 }
      );
    }

    // Check transfer status from NOW Payments
    const transferStatus = await getTransferStatus(transferId, token);

    if (transferStatus?.data) {
      // Update transfer record with latest status
      transfer.result = {
        ...transfer.result,
        ...transferStatus.data,
      };
      transfer.status = transferStatus.data?.result?.status || transfer.status;
      transfer.updatedAt = new Date();
      await transfer.save();

      return NextResponse.json({
        message: "Transfer status updated",
        data: transfer,
        error: false,
      });
    } else {
      return NextResponse.json({
        message: "Could not fetch transfer status",
        data: transfer,
        error: true,
      });
    }
  } catch (error) {
    console.error("Error getting transfer status:", error);

    const status = error.status || 500;
    const message = error.message || "Unknown error occurred";

    return NextResponse.json({ message, data: null, error: true }, { status });
  }
}
