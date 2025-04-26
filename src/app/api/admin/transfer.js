import { NextResponse } from "next/server";
import { mongoConnect } from "@/lib/mongoConnect";
import { transferModel } from "@/models/transfer.model";
import mongoose from "mongoose"; // Import mongoose for ObjectId validation

// IMPORTANT: Add authentication/authorization middleware here
// to ensure only admins can access these endpoints.

export async function GET(request) {
  try {
    await mongoConnect();

    const { searchParams } = new URL(request.url);

    // --- Filtering Logic ---
    const filter = {};
    const status = searchParams.get("status");
    const userId = searchParams.get("userId");
    // Add more filters as needed (e.g., date range)
    // const startDate = searchParams.get('startDate');
    // const endDate = searchParams.get('endDate');

    if (
      status &&
      ["waiting", "finished", "failed", "expired"].includes(status)
    ) {
      // Validate status
      filter.status = status;
    }
    if (userId) {
      if (!mongoose.Types.ObjectId.isValid(userId)) {
        return NextResponse.json(
          { message: "Invalid User ID format" },
          { status: 400 }
        );
      }
      filter.userId = userId;
    }
    // Example date range filtering (requires date parsing and validation)
    // if (startDate) filter.createdAt = { ...filter.createdAt, $gte: new Date(startDate) };
    // if (endDate) filter.createdAt = { ...filter.createdAt, $lte: new Date(endDate) };

    // --- Fetch Filtered Transfers ---
    // Add sorting, default to newest first. Add pagination if needed.
    const transfers = await transferModel
      .find(filter)
      .populate("userId", "name email") // Populate user details (name and email only)
      .sort({ createdAt: -1 }); // Sort by creation date descending

    // --- Analytics Calculation ---
    const totalTransfers = await transferModel.countDocuments(); // Total overall
    const pendingTransfers = await transferModel.countDocuments({
      status: "waiting",
    });
    const finishedTransfers = await transferModel.countDocuments({
      status: "finished",
    });

    // Calculate total revenue from finished transfers
    const revenueAggregation = await transferModel.aggregate([
      { $match: { status: "finished" } },
      { $group: { _id: null, totalRevenue: { $sum: "$amount" } } },
    ]);
    const totalRevenue =
      revenueAggregation.length > 0 ? revenueAggregation[0].totalRevenue : 0;

    const analyticsData = {
      totalTransfers,
      pendingTransfers,
      finishedTransfers,
      totalRevenue,
    };

    // --- Response ---
    return NextResponse.json({
      message: "Transfers fetched successfully",
      data: {
        transfers, // The filtered list of transfers
        analytics: analyticsData, // The analytics card data
      },
      error: false,
    });
  } catch (error) {
    console.error("Error fetching transfers:", error);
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
