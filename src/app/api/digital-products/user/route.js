// src/app/api/digital-products/purchase/route.js
import { NextResponse } from "next/server";
import mongoConnect from "@/lib/mongoConnect";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { digitalProductModel } from "@/models/digital.product.model";
import { userModel } from "@/models/user.model";
import { transferModel } from "@/models/transfer.model";
import { getNowPaymentsToken, createTransfer } from "@/lib/nowpayment.service";

// Authenticate user middleware
async function authenticateUser(request) {
  const cookieStore = await cookies();
  const auth_token = cookieStore.get("auth_token")?.value;

  if (!auth_token) {
    throw { status: 401, message: "Unauthorized: Missing token" };
  }

  try {
    const decoded = jwt.verify(auth_token, process.env.JWT_SECRET);
    if (!decoded || !decoded.userId) {
      throw { status: 401, message: "Invalid token payload" };
    }

    await mongoConnect();
    const user = await userModel.findById(decoded.userId);

    if (!user) {
      throw { status: 404, message: "User not found" };
    }

    return user;
  } catch (error) {
    if (error.status) throw error;
    throw { status: 401, message: `Authentication failed: ${error.message}` };
  }
}

export async function POST(request) {
  try {
    await mongoConnect();

    // Get user from authentication
    const user = await authenticateUser(request);

    // Get product ID from request body
    const { productId } = await request.json();

    if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
      return NextResponse.json(
        { message: "Invalid product ID", error: true },
        { status: 400 }
      );
    }

    // Find product
    const product = await digitalProductModel.findById(productId);

    if (!product) {
      return NextResponse.json(
        { message: "Product not found", error: true },
        { status: 404 }
      );
    }

    // Check if product is already purchased by user
    if (user.digitalProductsIds.includes(productId)) {
      return NextResponse.json(
        { message: "You already own this product", error: true },
        { status: 400 }
      );
    }

    // Check if product is available (not assigned to another user)
    if (product.userId) {
      return NextResponse.json(
        { message: "Product is not available for purchase", error: true },
        { status: 400 }
      );
    }

    const balance = await getUserBalance(user.nowPaymentAccountId);
    const balanceAmount =
      balance.data?.result?.balances?.["usdtbsc"]?.amount || user.balance;

    // Check if user has enough balance
    if (balanceAmount < product.price) {
      return NextResponse.json(
        { message: "Insufficient balance", error: true },
        { status: 400 }
      );
    }

    // Get NOW Payments token
    const tokenResponse = await getNowPaymentsToken();
    if (tokenResponse.error) {
      return NextResponse.json(
        { message: "Payment service unavailable", error: true },
        { status: 503 }
      );
    }

    // Create transfer from user to system account
    const transferResponse = await createTransfer(
      user,
      tokenResponse.data,
      product.price
    );
    if (transferResponse.error) {
      return NextResponse.json(
        {
          message: "Transfer failed: " + transferResponse.message,
          error: true,
        },
        { status: 500 }
      );
    }

    // Store transfer in database
    const transferData = new transferModel({
      userId: user._id,
      amount: product.price,
      currency: "usdtbsc",
      status: "completed",
      result: transferResponse.data.result,
    });

    await transferData.save();

    // Update user balance and add product to user's products
    user.balance = balanceAmount - product.price;
    user.digitalProductsIds.push(productId);
    user.transferId = transferData._id;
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
      },
      error: false,
    });
  } catch (error) {
    console.error("Error purchasing digital product:", error);

    const status = error.status || 500;
    const message = error.message || "Unknown error occurred";

    return NextResponse.json({ message, error: true }, { status });
  }
}
