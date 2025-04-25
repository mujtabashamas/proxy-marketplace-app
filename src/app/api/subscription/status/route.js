import { NextResponse } from "next/server";
import { paymentModel } from "@/models/payment.model";
import { transferModel } from "@/models/transfer.model";

import axios from "axios";
import { headers } from "next/headers";

async function getAuthenticatedUser(request) {
  const cookie = headers().get("cookie");
  try {
    const response = await axios.get(
      "http://localhost:3000/api/auth/verify-token",
      {
        headers: {
          Cookie: cookie,
        },
        withCredentials: true, // Important if you're using cookies
      }
    );
    return response.data.data.user;
  } catch (error) {
    console.error("Authrization Error", error?.response?.data || error.message);
    return null;
  }
}

// Handle GET requests
export async function GET(request) {
  try {
    const user = await getAuthenticatedUser(request);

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

      return NextResponse.json({
        message: "Pending payment found",
        data: {
          type: "payment",
          details: payment,
        },
        error: false,
      });
    }

    // Check if user has a pending transfer
    if (user.transferId) {
      const transfer = await transferModel.findById(user.transferId);

      if (!transfer) {
        return NextResponse.json(
          {
            message: "Transfer not found",
            data: null,
            error: true,
          },
          { status: 404 }
        );
      }

      return NextResponse.json({
        message: "Pending transfer found",
        data: {
          type: "transfer",
          details: transfer,
        },
        error: false,
      });
    }

    // Return current subscription if no payment/transfer is pending
    return NextResponse.json({
      message: "Subscription status fetched successfully",
      data: {
        type: "subscription",
        isSubscribed: user.isSubscribed,
        subscriptionExpiryDate: user.subscriptionExpiryDate,
        package: user.package,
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
