import { NextResponse } from "next/server";
import { paymentModel } from "@/models/payment.model";
import { userModel } from "@/models/user.model";
import axios from "axios";
import crypto from "crypto";
import { mongoConnect } from "@/lib/mongoConnect";
import {
  getNowPaymentsToken,
  getUserBalance,
  createTransfer,
} from "@/lib/nowpayment.service";
const NOWPAYMENTS_IPN_SECRET = process.env.NOWPAYMENTS_IPN_SECRET;

export async function POST(request) {
  try {
    await mongoConnect();
    const signature = request.headers.get("x-nowpayments-sig");
    const body = await request.json();

    // Get token for NOWPayments
    const token = await getNowPaymentsToken();

    // 1. Verify Signature
    const secret = NOWPAYMENTS_IPN_SECRET; // Your IPN secret from dashboard
    const expectedSignature = crypto
      .createHmac("sha512", secret)
      .update(JSON.stringify(body))
      .digest("hex");

    if (signature !== expectedSignature) {
      return NextResponse.json(
        { message: "Invalid signature", data: null, error: true },
        { status: 401 }
      );
    }

    const { payment_status, order_id } = body;

    // 2. Find Payment
    const payment = await paymentModel.findOne({ orderId: order_id });

    if (!payment) {
      return NextResponse.json(
        { message: "Payment not found", data: null, error: true },
        { status: 404 }
      );
    }

    // 3. Update Payment Status
    payment.status = payment_status;
    await payment.save();

    const user = await userModel.findById(payment.userId);
    if (!user) {
      return NextResponse.json({
        message: "User not found",
        data: null,
        error: true,
      });
    }

    // 4. If Failed or Expired
    if (["failed", "expired"].includes(payment_status)) {
      user.package = null;
      user.paymentId = null;
      await user.save();

      return NextResponse.json({
        message: "Payment failed or expired",
        data: { status: payment_status },
        error: false,
      });
    }

    // 5. If Finished, Check Balance and Transfer
    if (payment_status === "finished") {
      const userBalance = await getUserBalance(user);
      const packagePrice = payment.amount;

      if (userBalance >= packagePrice) {
        // Deduct balance
        const balance = userBalance - packagePrice;
        user.balance = balance;
        await user.save();

        // Call internal Transfer API (simulate or real)
        const transferResp = await createTransfer(user, token, packagePrice);

        await transferModel.create({
          userId: user._id,
          amount: packagePrice,
          status: "waiting",
          transferId: transferResp.result.id,
        });

        return NextResponse.json({
          message: "Transfer initiated after successful payment",
          data: {
            type: "transfer",
            status: "initiated",
            transferDetails: transferResp.result,
          },
          error: false,
        });
      } else {
        return NextResponse.json({
          message: "Insufficient balance after payment",
          data: { userBalance, required: packagePrice },
          error: true,
        });
      }
    }

    return NextResponse.json({
      message: "Unhandled payment status",
      data: { status: payment_status },
      error: false,
    });
  } catch (err) {
    console.error("Payment webhook error:", err);
    return NextResponse.json(
      {
        message: "Internal server error",
        data: null,
        error: true,
      },
      { status: 500 }
    );
  }
}
