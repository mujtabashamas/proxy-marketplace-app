import { NextResponse } from "next/server";
import mongoConnect from "@/lib/mongoConnect";
import { paymentModel } from "@/models/payment.model"; // Use paymentModel
import mongoose from "mongoose"; // Import mongoose for ObjectId validation

// IMPORTANT: Add authentication/authorization middleware here
// to ensure only admins can access these endpoints.

export async function GET(request) {
  try {
    await mongoConnect();

    const { searchParams } = new URL(request.url);

    // --- Filtering Logic ---
    const baseFilter = {};
    const status = searchParams.get("status");
    const userId = searchParams.get("userId");
    // Add more filters as needed (e.g., date range, currency)
    // const currency = searchParams.get('currency');

    if (
      status &&
      ["pending", "finished", "failed", "expired"].includes(status)
    ) {
      // Validate status from paymentModel enum
      baseFilter.status = status;
    }

    if (userId) {
      if (!mongoose.Types.ObjectId.isValid(userId)) {
        return NextResponse.json(
          { message: "Invalid User ID format" },
          { status: 400 }
        );
      }
      baseFilter.userId = userId;
    }

    // --- Fetch Filtered Payments ---
    // Add sorting, default to newest first. Add pagination if needed.
    const payments = await paymentModel
      .find(baseFilter)
      .populate("userId", "fullName") // Populate user details (name and email only)
      .sort({ createdAt: -1 }); // Sort by creation date descending

    // --- Analytics Calculation ---

    if (status) baseFilter.status = status;
    if (userId) baseFilter.userId = userId;

    const totalPayments = await paymentModel.countDocuments(baseFilter);
    const pendingPayments = await paymentModel.countDocuments({
      ...baseFilter,
      status: "pending",
    });
    const finishedPayments = await paymentModel.countDocuments({
      ...baseFilter,
      status: "finished",
    });

    // Calculate total value of finished payments (assuming 'amount' field represents value)
    const revenueAggregation = await paymentModel.aggregate([
      { $match: { ...baseFilter, status: "finished" } }, // Filter for finished payments
      { $group: { _id: null, totalAmount: { $sum: "$amount" } } }, // Sum the 'amount' field
    ]);
    const totalRevenue =
      revenueAggregation.length > 0 ? revenueAggregation[0].totalAmount : 0;

    const analyticsData = {
      totalPayments,
      pendingPayments,
      finishedPayments,
      totalRevenue, // Use the calculated total revenue from payments
    };

    // --- Response ---
    return NextResponse.json({
      message: "Payments fetched successfully",
      // ? `Found ${filteredPayments.length} payments matching "${searchQuery}"`
      // : "Payments fetched successfully",
      data: {
        payments: payments, // The filtered list of payments
        analytics: analyticsData, // The analytics card data
      },
      error: false,
    });
  } catch (error) {
    console.error("Error fetching payments:", error);
    if (error.kind === "ObjectId") {
      // Catch invalid ObjectId from populate or filter
      return NextResponse.json(
        { message: "Invalid ID format provided" },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { message: "Internal Server Error", error: error.message || error },
      { status: 500 }
    );
  }
}
