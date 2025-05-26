import { NextResponse } from "next/server";
import mongoConnect from "@/lib/mongoConnect";
import { userModel } from "@/models/user.model";
import { transferModel } from "@/models/transfer.model";
import { paymentModel } from "@/models/payment.model";
// payment.model might not be needed if amount is on transferModel
// import { paymentModel } from "@/models/payment.model";
import { transactionModel } from "@/models/transaction.model";


export async function GET(request) {
  try {
    await mongoConnect();

    const totalUsers = await userModel.countDocuments();
    const subscribedUsers = await userModel.countDocuments({
      isSubscribed: true,
    });
    const pendingTransfers = await transferModel.countDocuments({
      status: "waiting",
    });
    const finishedTransfers = await transferModel.countDocuments({
      status: "finished",
    });

    // Payment counts
    const pendingPayments = await paymentModel.countDocuments({
      status: "pending",
    });
    const finishedPayments = await paymentModel.countDocuments({
      status: "finished",
    });
    // Calculate total payments (pending + finished)
    const totalPayments = pendingPayments + finishedPayments;

    // Calculate total revenue from finished transfers
    const revenueAggregation = await paymentModel.aggregate([
      { $match: { status: "finished" } }, // Filter for finished transfers
      { $group: { _id: null, totalRevenue: { $sum: "$result.amount_received" } } }, // Sum the 'amount' field
    ]);

    // Extract the total revenue, default to 0 if no finished transfers
    const totalRevenue =
      revenueAggregation.length > 0 ? revenueAggregation[0].totalRevenue : 0;

    const analyticsData = {
      totalUsers,
      subscribedUsers,
      pendingTransfers,
      finishedTransfers,
      pendingPayments,
      finishedPayments,
      totalPayments,
      totalRevenue,
    };

    const transactions = await transactionModel.find({});
    const users = await userModel.find({});

    return NextResponse.json({
      message: "Admin analytics fetched successfully",
      data: {
        analyticsData,
        transactions,
        users,
      },
      error: false,
    });
  } catch (error) {
    console.error("Error fetching admin analytics:", error);
    return NextResponse.json(
      { message: "Internal Server Error", error: error.message || error },
      { status: 500 }
    );
  }
}
