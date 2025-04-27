import mongoConnect from "@/lib/mongoConnect";
import { NextResponse } from "next/server";
import packages from "@/lib/packages.json";
import { userModel } from "@/models/user.model";
import { paymentModel } from "@/models/payment.model";
import { transferModel } from "@/models/transfer.model";
import { cookies } from "next/headers";
import {
  getNowPaymentsToken,
  createSubPartnerAccount,
  getUserBalance,
  createTransfer,
  createPayment,
} from "@/lib/nowpayment.service";
import jwt from "jsonwebtoken";

export async function POST(request) {
  try {
    const cookieStore = await cookies();
    const auth_token = cookieStore.get("auth_token")?.value;
    const decoded = jwt.verify(auth_token, process.env.JWT_SECRET);

    if (!decoded) {
      return NextResponse.json(
        { message: "Unauthorized", data: null, error: "Unauthorized" },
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

    const { packageId } = await request.json();
    const selectedPackage = packages.find((pkg) => pkg.uniqueId === packageId);
    if (!selectedPackage) {
      return NextResponse.json(
        { message: "Package not found", data: null, error: true },
        { status: 404 }
      );
    }

    let result = null;
    let token = await getNowPaymentsToken();
    if (token.error) {
      return NextResponse.json(
        { message: token.message, data: null, error: true },
        { status: 500 }
      );
    }
    token = token.data;

    // Create sub-partner account if not exists
    if (!user.nowPaymentAccountId) {
      try {
        result = await createSubPartnerAccount(user, token);
        if (result.error) {
          return NextResponse.json(
            { message: result.message, data: null, error: true },
            { status: 500 }
          );
        }
        const accountId = result.data;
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
      result = await getUserBalance(user.nowPaymentAccountId);
      console.log('result', result);
      if (result.error) {
        return NextResponse.json(
          { message: result.message, data: null, error: true },
          { status: 500 }
        );
      }

      const userBalance = result.data;
      if (userBalance.length > 0 && userBalance[0].amount >= selectedPackage.price) {
        result = await createTransfer(
          user,
          token,
          selectedPackage.price
        );
        if (result.error) {
          return NextResponse.json(
            { message: result.message, data: null, error: true },
            { status: 500 }
          );
        }
        const transferResp = result.data;
        // Transfer logic
        const transfer = await transferModel.create({
          userId: user._id,
          amount: selectedPackage.price,
          status: transferResp.status,
          result: transferResp,
        });

        transfer.transferId = transferResp.result.id;
        await transfer.save();

        user.transferId = transfer._id;
        await user.save();

        return NextResponse.json({
          message: "Transfer successful",
          data: { type: "transfer", result: transferResp },
          error: false,
        });
      } else {
        result = await createPayment(
          user,
          token,
          selectedPackage.price
        );
        if (result.error) {
          return NextResponse.json(
            { message: result.message, data: null, error: true },
            { status: 500 }
          );
        }
        const paymentResp = result.data;
        // Payment logic
        const payment = await paymentModel.create({
          userId: user._id,
          amount: selectedPackage.price,
          status: paymentResp.status,
          result: paymentResp,
          currency: selectedPackage.currency,
        });

        payment.orderId = paymentResp.payment_id;
        await payment.save();

        user.paymentId = payment._id;
        user.package = selectedPackage;
        await user.save();

        return NextResponse.json({
          message: "Payment created",
          data: {
            type: "payment",
            result: paymentResp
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
