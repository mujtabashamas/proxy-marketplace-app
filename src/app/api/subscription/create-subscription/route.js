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
    console.log(auth_token)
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

    const token = await getNowPaymentsToken();

    // Create sub-partner account if not exists
    if (!user.nowPaymentAccountId) {
      try {
        const accountId = await createSubPartnerAccount(user, token);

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
      const userBalance = await getUserBalance(user);
      if (userBalance >= selectedPackage.price) {
        const transferResp = await createTransfer(
          user,
          token,
          selectedPackage.price
        );
        // Transfer logic
        const transfer = await transferModel.create({
          userId: user._id,
          amount: selectedPackage.price,
          status: "waiting",
        });

        transfer.transferId = transferResp.result.id;
        await transfer.save();

        user.transferId = transfer._id;
        await user.save();

        return NextResponse.json({
          message: "Transfer successful",
          data: { type: "transfer", transferResp },
          error: false,
        });
      } else {
        const paymentResp = await createPayment(
          user,
          token,
          selectedPackage.price
        );
        // Payment logic
        const payment = await paymentModel.create({
          userId: user._id,
          amount: selectedPackage.price,
          status: "pending",
          currency: selectedPackage.currency,
        });

        payment.orderId = paymentResp.result.payment_id;
        await payment.save();

        user.paymentId = payment._id;
        user.package = selectedPackage;
        await user.save();

        return NextResponse.json({
          message: "Payment created",
          data: {
            type: "payment",
            payment_address: paymentResp.result.pay_address,
            paymentResp,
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
