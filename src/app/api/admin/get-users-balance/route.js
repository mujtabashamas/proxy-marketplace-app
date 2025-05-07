import { NextResponse } from "next/server";
import mongoConnect from "@/lib/mongoConnect";
import { userModel } from "@/models/user.model";
import { getNowPaymentsToken, getUserBalance } from "@/lib/nowpayment.service";

// Route to update all users' balances from NowPayments
export async function GET(request) {
  try {
    await mongoConnect();

    // Get all users with nowPaymentAccountId
    const users = await userModel
      .find({
        nowPaymentAccountId: { $ne: null },
      })
      .select("_id fullName email nowPaymentAccountId balance");

    if (!users || users.length === 0) {
      return NextResponse.json(
        {
          message: "No users with NowPayment accounts found",
          data: null,
          error: false,
        },
        { status: 200 }
      );
    }

    // Get NowPayments token
    const tokenResponse = await getNowPaymentsToken();
    if (tokenResponse.error) {
      return NextResponse.json(
        {
          message: "Failed to get NowPayments token",
          data: null,
          error: true,
        },
        { status: 500 }
      );
    }

    // Process users sequentially to avoid rate limiting
    const results = [];
    const errors = [];

    for (const user of users) {
      try {
        // Get user balance from NowPayments
        const balanceResponse = await getUserBalance(user.nowPaymentAccountId);

        if (balanceResponse.error) {
          errors.push({
            userId: user._id,
            email: user.email,
            error: balanceResponse.message,
          });
          continue;
        }

        // Find USDT balance (or other preferred currency)
        const balances = balanceResponse.data;
        let usdtBalance = 0;

        // Look for USDT balance (typically usdtbsc or similar)
        const usdtEntry = balances.find(
          (b) =>
            b.currency.toLowerCase().includes("usdt") ||
            b.currency.toLowerCase() === "usdtbsc"
        );

        if (usdtEntry) {
          usdtBalance = parseFloat(usdtEntry.amount) || 0;
        } else if (balances.length > 0) {
          // If no USDT, use the first available balance
          usdtBalance = parseFloat(balances[0].amount) || 0;
        }

        // Update user balance in database
        await userModel.findByIdAndUpdate(
          user._id,
          { $set: { balance: usdtBalance } },
          { new: true }
        );

        results.push({
          userId: user._id,
          email: user.email,
          fullName: user.fullName,
          previousBalance: user.balance,
          newBalance: usdtBalance,
          updated: true,
        });

        // Add a small delay to prevent overwhelming the API
        await new Promise((resolve) => setTimeout(resolve, 200));
      } catch (userError) {
        errors.push({
          userId: user._id,
          email: user.email,
          error: userError.message || "Unknown error processing user",
        });
      }
    }

    return NextResponse.json(
      {
        message: `Updated balances for ${results.length} users. Failed: ${errors.length}`,
        data: {
          updated: results,
          errors: errors,
          summary: {
            total: users.length,
            successful: results.length,
            failed: errors.length,
          },
        },
        error: errors.length > 0,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error updating user balances:", error);
    return NextResponse.json(
      {
        message: "Internal Server Error",
        error: error.message || error,
        data: null,
      },
      { status: 500 }
    );
  }
}

// Optional: Add a scheduled function that runs this update periodically
export async function POST(request) {
  try {
    // This could be used for manual triggers with additional parameters
    const { searchParams } = new URL(request.url);
    const specificUserId = searchParams.get("userId");

    await mongoConnect();

    // Build query based on parameters
    const query = { nowPaymentAccountId: { $ne: null } };
    if (specificUserId) {
      query._id = specificUserId;
    }

    // Get users matching the query
    const users = await userModel
      .find(query)
      .select("_id fullName email nowPaymentAccountId balance");

    if (!users || users.length === 0) {
      return NextResponse.json(
        {
          message: "No matching users found",
          data: null,
          error: false,
        },
        { status: 200 }
      );
    }

    // Get NowPayments token
    const tokenResponse = await getNowPaymentsToken();
    if (tokenResponse.error) {
      return NextResponse.json(
        {
          message: "Failed to get NowPayments token",
          data: null,
          error: true,
        },
        { status: 500 }
      );
    }

    // Process users sequentially
    const results = [];
    const errors = [];

    for (const user of users) {
      try {
        const balanceResponse = await getUserBalance(user.nowPaymentAccountId);

        if (balanceResponse.error) {
          errors.push({
            userId: user._id,
            email: user.email,
            error: balanceResponse.message,
          });
          continue;
        }

        // Find USDT balance
        const balances = balanceResponse.data;
        let usdtBalance = 0;

        const usdtEntry = balances.find(
          (b) =>
            b.currency.toLowerCase().includes("usdt") ||
            b.currency.toLowerCase() === "usdtbsc"
        );

        if (usdtEntry) {
          usdtBalance = parseFloat(usdtEntry.amount) || 0;
        } else if (balances.length > 0) {
          usdtBalance = parseFloat(balances[0].amount) || 0;
        }

        // Update user balance
        await userModel.findByIdAndUpdate(
          user._id,
          { $set: { balance: usdtBalance } },
          { new: true }
        );

        results.push({
          userId: user._id,
          email: user.email,
          fullName: user.fullName,
          previousBalance: user.balance,
          newBalance: usdtBalance,
          updated: true,
        });

        await new Promise((resolve) => setTimeout(resolve, 200));
      } catch (userError) {
        errors.push({
          userId: user._id,
          email: user.email,
          error: userError.message || "Unknown error processing user",
        });
      }
    }

    return NextResponse.json(
      {
        message: `Updated balances for ${results.length} users. Failed: ${errors.length}`,
        data: {
          updated: results,
          errors: errors,
          summary: {
            total: users.length,
            successful: results.length,
            failed: errors.length,
          },
        },
        error: errors.length > 0,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error updating user balances:", error);
    return NextResponse.json(
      {
        message: "Internal Server Error",
        error: error.message || error,
        data: null,
      },
      { status: 500 }
    );
  }
}
