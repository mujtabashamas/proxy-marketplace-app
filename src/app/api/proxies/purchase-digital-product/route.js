// src/app/api/digital-products/purchase/route.js
import { NextResponse } from "next/server";
import mongoConnect from "@/lib/mongoConnect";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { digitalProductModel } from "@/models/digital.product.model";
import { userModel } from "@/models/user.model";
import { transferModel } from "@/models/transfer.model";
import {
  getNowPaymentsToken,
  createTransfer,
  getUserBalance,
} from "@/lib/nowpayment.service";

export async function POST(request) {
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

    // Get product ID from request body
    const { productId, duration } = await request.json();

    if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
      return NextResponse.json(
        { message: "Invalid product ID", data: null, error: true },
        { status: 400 }
      );
    }

    if (!duration) {
      return NextResponse.json(
        { message: "Duration is required", data: null, error: true },
        { status: 400 }
      );
    }

    console.log(duration);
    // Find product
    const product = await digitalProductModel.findById(productId);

    if (!product) {
      return NextResponse.json(
        { message: "Product not found", data: null, error: true },
        { status: 404 }
      );
    }

    // Check if product is already purchased by user
    if (user.digitalProducts.includes(productId)) {
      return NextResponse.json(
        { message: "You already own this product", data: null, error: true },
        { status: 400 }
      );
    }

    // Check if product is available (not assigned to another user)
    if (product.userId) {
      return NextResponse.json(
        {
          message: "Product is not available for purchase",
          data: null,
          error: true,
        },
        { status: 400 }
      );
    }

    const balance = await getUserBalance(user.nowPaymentAccountId);
    const balanceAmount =
      balance.data?.result?.balances?.["usdtbsc"]?.amount || user.balance;

    // Check if user has enough balance
    if (balanceAmount < product.prices[duration]) {
      return NextResponse.json(
        { message: "Insufficient balance", data: null, error: true },
        { status: 400 }
      );
    }

    // Get NOW Payments token
    const tokenResponse = await getNowPaymentsToken();
    if (tokenResponse.error) {
      return NextResponse.json(
        { message: "Payment service unavailable", data: null, error: true },
        { status: 503 }
      );
    }

    // Create transfer from user to system account
    const transferResponse = await createTransfer(
      user,
      tokenResponse.data,
      product.prices[duration]
    );
    console.log(transferResponse);
    if (transferResponse.error) {
      return NextResponse.json(
        {
          message: "Transfer failed: " + transferResponse.message,
          data: null,
          error: true,
        },
        { status: 500 }
      );
    }

    // Store transfer in database
    const transferData = new transferModel({
      userId: user._id,
      amount: product.prices[duration],
      currency: "usdtbsc",
      status: "completed",
      result: transferResponse.data.result,
    });

    await transferData.save();

    // Update user balance and add product to user's products
    user.balance = balanceAmount - product.prices[duration];
    user.digitalProducts.push(productId);
    user.transferId = transferData._id;
    user.subscriptionExpiryDate = new Date(
      new Date().getTime() +
        (duration === "daily"
          ? 1 * 24 * 60 * 60 * 1000
          : duration === "weekly"
          ? 7 * 24 * 60 * 60 * 1000
          : duration === "monthly"
          ? 30 * 24 * 60 * 60 * 1000
          : 0)
    );
    await user.save();

    // Update product with user ID
    product.userId = user._id;
    await product.save();

    return NextResponse.json({
      message: "Digital product purchased successfully",
      data: {
        product,
        transferId: transferResponse.data.id,
        transfer: transferData,
        remainingBalance: user.balance,
        subscriptionExpiryDate: user.subscriptionExpiryDate,
      },
      error: false,
    });
  } catch (error) {
    console.error("Error purchasing digital product:", error);

    const status = error.status || 500;
    const message = error.message || "Unknown error occurred";

    return NextResponse.json({ message, data: null, error: true }, { status });
  }
}
