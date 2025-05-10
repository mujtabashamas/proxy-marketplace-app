import { NextResponse } from "next/server";
import { paymentModel } from "@/models/payment.model";
import { userModel } from "@/models/user.model";
import jwt from "jsonwebtoken";
import mongoConnect from "@/lib/mongoConnect";
import { cookies } from "next/headers";
import { getPaymentStatus, getUserBalance } from "@/lib/nowpayment.service";

// Handle GET requests
export async function GET(request) {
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
        {
          message: "User not authenticated",
          data: null,
          error: true,
        },
        { status: 401 }
      );
    }

    // Check if user has a pending payment
    if (user.paymentId) {
      const payment = await paymentModel.findById(user.paymentId);
      if (!payment) {
        return NextResponse.json(
          {
            message: "Payment not found",
            data: null,
            error: true,
          },
          { status: 404 }
        );
      }

      const paymentStatus = await getPaymentStatus(payment.result.payment_id);
      console.log(paymentStatus.data);
      if (paymentStatus?.data) {
        if (paymentStatus?.data?.payment_status === "finished") {
          // user.isSubscribed = true;
          // user.subscriptionExpiryDate = new Date(
          //   new Date().getTime() + user.package.durationDays * 24 * 60 * 60 * 1000
          // );
          user.paymentId = null;
          await user.save();

          payment.result = {
            ...payment.result,
            ...paymentStatus?.data,
            status: paymentStatus?.data?.payment_status,
          };
          payment.status = paymentStatus?.data?.payment_status;
          await payment.save();

          let result = await getUserBalance(user.nowPaymentAccountId);
          if (result.error) {
            return NextResponse.json(
              { message: result.message, data: null, error: true },
              { status: 500 }
            );
          }

          console.log("result", result);
          user.balance =
            result?.data?.find((item) => item.currency === "usdtbsc")?.amount ||
            user.balance;
          await user.save();

          return NextResponse.json({
            message: "Payment completed",
            data: {
              type: "payment-completed",
              result: payment.result,
            },
            error: false,
          });
        } else {
          // check valid until, if expired then make null
          let validDate = payment?.result?.valid_until;
          if (validDate && new Date(validDate) < new Date()) {
            user.paymentId = null;
            await user.save();
            return NextResponse.json({
              message: "Payment expired",
              data: {
                type: "payment-expired",
                result: payment.result,
              },
              error: false,
            });
          }

          payment.result = {
            ...payment.result,
            ...paymentStatus?.data,
            status: paymentStatus?.data?.payment_status,
          };
          payment.status = paymentStatus?.data?.payment_status;
          await payment.save();
          return NextResponse.json({
            message: "Pending payment found",
            data: {
              type: "payment",
              result: payment.result,
            },
            error: false,
          });
        }
      }
    }

    let payments = await paymentModel.find({
      userId: user._id,
      status: "finished",
    });
    payments = payments.map((payment) => payment.result);

    // Return current subscription if no payment is pending
    return NextResponse.json({
      message: "Subscription status fetched successfully",
      data: {
        type: "subscription",
        isSubscribed: user.isSubscribed,
        subscriptionExpiryDate: user.subscriptionExpiryDate,
        package: user.package,
        payments,
      },
      error: false,
    });
  } catch (error) {
    console.error("Error getting subscription status:", error);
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

// Handle POST requests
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

    const { paymentId, status } = await request.json();

    const payment = await paymentModel.findOne({
      orderId: paymentId,
    });
    if (!payment) {
      return NextResponse.json(
        { message: "Payment not found", data: null, error: true },
        { status: 404 }
      );
    }

    payment.status = status;
    await payment.save();

    return NextResponse.json({
      message: "Payment status updated successfully",
      data: payment,
      error: false,
    });
  } catch (error) {
    console.error("Error getting subscription status:", error);
    return NextResponse.json(
      { message: "Internal server error", data: null, error: true },
      { status: 500 }
    );
  }
}
