import { NextResponse } from "next/server";
import { paymentModel } from "@/models/payment.model";
import { userModel } from "@/models/user.model";
import axios from "axios";
import crypto from "crypto";
import { mongoConnect } from "@/lib/mongoConnect";

const NOW_PAYMENTS_BASE_URL = "https://api.nowpayments.io/v1";
const NOW_PAYMENTS_EMAIL = process.env.NOW_PAYMENTS_EMAIL;
const NOW_PAYMENTS_PASSWORD = process.env.NOW_PAYMENTS_PASSWORD;
const NOW_PAYMENTS_API_KEY = process.env.NOW_PAYMENTS_API_KEY;
const NOW_PAYMENT_PARTNER_ID = process.env.NOWPAYMENTS_ID;
const NOWPAYMENTS_IPN_SECRET = process.env.NOWPAYMENTS_IPN_SECRET;

export async function POST(request) {
  try {
    await mongoConnect();
    const body = await request.json();
    const signature = request.headers.get("x-nowpayments-sig");

    // Get token for NOWPayments
    const { data: authData } = await axios.post(
      `${NOW_PAYMENTS_BASE_URL}/auth`,
      {
        email: NOW_PAYMENTS_EMAIL,
        password: NOW_PAYMENTS_PASSWORD,
      },
      {
        headers: { "Content-Type": "application/json" },
      }
    );
    const token = authData.token;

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
    const payment = await paymentModel
      .findOne({ orderId: order_id })
      .populate("userId");

    if (!payment) {
      return NextResponse.json(
        { message: "Payment not found", data: null, error: true },
        { status: 404 }
      );
    }

    // 3. Update Payment Status
    payment.status = payment_status;
    await payment.save();

    // 4. If Failed or Expired
    if (["failed", "expired"].includes(payment_status)) {
      return NextResponse.json({
        message: "Payment failed or expired",
        data: { status: payment_status },
        error: false,
      });
    }

    // 5. If Finished, Check Balance and Transfer
    if (payment_status === "finished") {
      const user = await userModel.findById(payment.userId);
      if (!user) {
        return NextResponse.json({
          message: "User not found",
          data: null,
          error: true,
        });
      }

      const { data: balanceData } = await axios.get(
        `${NOW_PAYMENTS_BASE_URL}/sub-partner/balance/${user.nowPaymentAccountId}`,
        {
          headers: {
            "x-api-key": NOW_PAYMENTS_API_KEY,
          },
        }
      );

      const userBalance = balanceData.result?.balances?.usddtrc20?.amount ?? 0;
      const packagePrice = payment.amount;

      if (userBalance >= packagePrice) {
        // Deduct balance
        user.balance -= packagePrice;
        await user.save();

        // Call internal Transfer API (simulate or real)
        const { data: transferResp } = await axios.post(
          `${NOW_PAYMENTS_BASE_URL}/sub-partner/transfer`,
          {
            currency: "trx", // Or whatever currency you're using
            amount: packagePrice, // Or the amount of credits
            from_id: user.nowPaymentAccountId, // The user's NowPayments account ID
            to_id: NOW_PAYMENT_PARTNER_ID, // YOUR NowPayments account ID
          },
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );
        return NextResponse.json({
          message: "Transfer initiated after successful payment",
          data: {
            type: "transfer",
            status: "initiated",
            transferDetails: transferResp.data,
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
