import { mongoConnect } from "@/lib/mongoConnect";
import { NextResponse } from "next/server";
import axios from "axios";
import packages from "@/lib/packages.json";
import { userModel } from "@/models/user.model";
import { paymentModel } from "@/models/payment.model";
import { transferModel } from "@/models/transfer.model";

const NOW_PAYMENTS_BASE_URL = "https://api.nowpayments.io/v1";
const NOW_PAYMENTS_EMAIL = process.env.NOW_PAYMENTS_EMAIL;
const NOW_PAYMENTS_PASSWORD = process.env.NOW_PAYMENTS_PASSWORD;
const NOW_PAYMENTS_API_KEY = process.env.NOW_PAYMENTS_API_KEY;
const APP_URL = process.env.NEXT_PUBLIC_APP_URL;
const NOW_PAYMENT_PARTNER_ID = process.env.NOWPAYMENTS_ID;

export async function POST(request) {
  try {
    await mongoConnect();
    const { packageId, userId } = await request.json();

    const user = await userModel.findById(userId);
    if (!user) {
      return NextResponse.json(
        { message: "User not found", data: null, error: true },
        { status: 404 }
      );
    }

    const selectedPackage = packages.find((pkg) => pkg.uniqueId === packageId);
    if (!selectedPackage) {
      return NextResponse.json(
        { message: "Package not found", data: null, error: true },
        { status: 404 }
      );
    }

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

    // Create sub-partner account if not exists
    if (!user.nowPaymentAccountId) {
      try {
        const { data: createAccData } = await axios.post(
          `${NOW_PAYMENTS_BASE_URL}/sub-partner/balance`,
          {
            name: `${user.fullName.slice(0, 20)}_${user._id
              .toString()
              .slice(-8)}`,
          },
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );

        const accountId = createAccData.result?.id;
        if (!accountId) {
          return NextResponse.json(
            { message: "Account ID not returned", data: null, error: true },
            { status: 400 }
          );
        }

        user.nowPaymentAccountId = accountId;
        await user.save();
      } catch (error) {
        console.error("NOWPayments account creation error:", error);
        return NextResponse.json(
          {
            message: "Failed to create payment account",
            data: null,
            error: true,
          },
          { status: 500 }
        );
      }
    }

    // Check balance
    try {
      const { data: balanceData } = await axios.get(
        `${NOW_PAYMENTS_BASE_URL}/sub-partner/balance/${user.nowPaymentAccountId}`,
        {
          headers: {
            "x-api-key": NOW_PAYMENTS_API_KEY,
          },
        }
      );

      const userBalance = balanceData.result?.balances?.usddtrc20?.amount ?? 0;

      if (userBalance >= selectedPackage.price) {
        // Transfer logic
        const transfer = await transferModel.create({
          userId: user._id,
          amount: selectedPackage.price,
          package: selectedPackage,
          status: "waiting",
        });

        const { data: transferResp } = await axios.post(
          `${NOW_PAYMENTS_BASE_URL}/sub-partner/transfer`,
          {
            currency: "trx", // Or whatever currency you're using
            amount: selectedPackage.price, // Or the amount of credits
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

        transfer.transactionId = transferResp.result.transaction_id;
        await transfer.save();

        user.transferId = transfer._id;
        await user.save();

        return NextResponse.json({
          message: "Transfer successful",
          data: { type: "transfer", transfer },
          error: false,
        });
      } else {
        // Payment logic
        const payment = await paymentModel.create({
          userId: user._id,
          amount: selectedPackage.price,
          status: "pending",
          currency: selectedPackage.currency,
        });

        console.log("payment", token);

        const { data: paymentResp } = await axios.post(
          `${NOW_PAYMENTS_BASE_URL}/sub-partner/payment`,
          {
            currency: "trx",
            amount: selectedPackage.price,
            sub_partner_id: user.nowPaymentAccountId,
            is_fixed_rate: false,
            is_fee_paid_by_user: false,
            ipn_callback_url: `${APP_URL}/payment/ipn-callback`, // Adjust to your actual callback URL
          },
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "x-api-key": NOW_PAYMENTS_API_KEY,
              "Content-Type": "application/json",
            },
          }
        );

        console.log("paymentResp", paymentResp);

        payment.orderId = paymentResp.result.payment_id;
        await payment.save();

        user.paymentId = payment._id;
        await user.save();

        return NextResponse.json({
          message: "Payment created",
          data: {
            type: "payment",
            payment_url: paymentResp.result.pay_address,
            payment,
          },
          error: false,
        });
      }
    } catch (error) {
      console.error(
        "NOWPayments payment error:",
        error?.response?.data || error.message
      );
      return NextResponse.json(
        { message: "Payment processing failed", data: null, error: true },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error("Subscription creation error:", error);
    return NextResponse.json(
      { message: "Internal server error", data: null, error: true },
      { status: 500 }
    );
  }
}
