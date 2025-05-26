// src/app/api/digital-products/purchase/route.js
import { NextResponse } from "next/server";
import mongoConnect from "@/lib/mongoConnect";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { productModel } from "@/models/product.model";
import { digitalProductModel } from "@/models/digital.product.model";
import { userModel } from "@/models/user.model";
import { transferModel } from "@/models/transfer.model";
import { modemModel } from "@/models/modem.model";
import {
  getNowPaymentsToken,
  createTransfer,
  getUserBalance,
} from "@/lib/nowpayment.service";
import { transactionModel } from "@/models/transaction.model";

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
    const user = await userModel.findById(decoded.userId).populate([
      "digitalProducts",
    ]);

    console.log(user);

    if (!user) {
      return NextResponse.json(
        { message: "User not found", data: null, error: true },
        { status: 404 }
      );
    }

    // Get product ID from request body
    const body = await request.json();
    const { productId, duration, quantity } = body;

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

    // Find product
    const product = await productModel.findById(productId);

    if (!product) {
      return NextResponse.json(
        { message: "Product not found", data: null, error: true },
        { status: 404 }
      );
    }

    const balance = await getUserBalance(user.nowPaymentAccountId);
    const balanceAmount =
      balance.data?.result?.balances?.["usdtbsc"]?.amount || user.balance;

    // Check if user has enough balance
    if (balanceAmount < product.pricing[duration] * quantity) {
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
    // const transferResponse = await createTransfer(
    //   user,
    //   tokenResponse.data,
    //   product.prices[duration]
    // );
    // console.log(transferResponse);
    // if (transferResponse.error) {
    //   return NextResponse.json(
    //     {
    //       message: "Transfer failed: " + transferResponse.message,
    //       data: null,
    //       error: true,
    //     },
    //     { status: 500 }
    //   );
    // }

    // Store transfer in database
    // const transferData = new transferModel({
    //   userId: user._id,
    //   amount: product.prices[duration],
    //   currency: "usdtbsc",
    //   status: "completed",
    //   result: transferResponse.data.result,
    // });

    // await transferData.save();

    // Find and assign a digital product from assigned servers
    let assignedDigitalProduct = null;
    for (const serverId of product.assignedServers) {
      const digitalProduct = await digitalProductModel.findOne({
        serverId,
        userId: null,
        isListed: true,
      });
      if (digitalProduct) {
            digitalProduct.userId = user._id;
            digitalProduct.expiry = new Date(
              new Date().getTime() +
                (duration === "daily"
                  ? quantity * 24 * 60 * 60 * 1000
              : duration === "weekly"
              ? quantity * 7 * 24 * 60 * 60 * 1000
              : duration === "monthly"
              ? quantity * 30 * 24 * 60 * 60 * 1000
              : 0)
        );
        await digitalProduct.save();
        assignedDigitalProduct = digitalProduct;
        break;
      } 
    }
    if (!assignedDigitalProduct) {
      return NextResponse.json(
        {
          message: "No available proxy for this product",
          data: null,
          error: true,
        },
        { status: 400 }
      );
    }

    console.log(assignedDigitalProduct);

    // Update user balance and add product to user's products
    user.balance = balanceAmount - product.pricing[duration] * quantity;
    user.digitalProducts.push(assignedDigitalProduct._id);
    user.assignedModems.push(assignedDigitalProduct.modemId);
    user.isSubscribed = true;
    // user.transferId = transferData._id;
    await user.save();

    // Update product with new assigned port
    product.assignedPorts.push({
      userId: user._id,
      price: product.pricing[duration] * quantity,
      tenure: `${quantity} ${duration}`,
      portId: assignedDigitalProduct._id,
    });
    product.availablePorts = product.availablePorts - quantity;
    await product.save();

    // Log transaction
    await transactionModel.create({
      userId: user._id,
      productId: product._id,
      digitalProductId: assignedDigitalProduct._id,
      type: "purchase",
      amount: product.pricing[duration] * quantity,
      currency: "USD",
      duration: `${quantity} ${duration}`,
      status: "success",
      assignedPort: assignedDigitalProduct._id,
      serverId: assignedDigitalProduct.serverId,
      meta: {
        expiry: assignedDigitalProduct.expiry,
      },
    });

    return NextResponse.json({
      message: "Digital product purchased successfully",
      data: {
        product,
        assignedDigitalProduct,
        // transferId: transferResponse.data.id,
        // transfer: transferData,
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
