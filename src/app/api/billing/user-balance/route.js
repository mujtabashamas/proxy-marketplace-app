import { NextResponse } from "next/server";
import mongoConnect from "@/lib/mongoConnect";
import { userModel } from "@/models/user.model";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { getUserBalance } from "@/lib/nowpayment.service"; // Import the service function

export async function GET(request) {
  let userId; // For logging in catch block

  try {
    // --- 1. Authentication ---
    const cookieStore = await cookies();
    const auth_token = cookieStore.get("auth_token")?.value;

    if (!auth_token) {
      return NextResponse.json(
        {
          message: "Unauthorized: Missing token",
          data: null,
          error: "MISSING_TOKEN",
        },
        { status: 401 }
      );
    }

    let decoded;
    try {
      decoded = jwt.verify(auth_token, process.env.JWT_SECRET);
    } catch (jwtError) {
      console.error("JWT Verification Error:", jwtError.message);
      return NextResponse.json(
        {
          message: `Unauthorized: ${jwtError.message}`,
          data: null,
          error: "INVALID_TOKEN",
        },
        { status: 401 }
      );
    }

    if (!decoded || !decoded.userId) {
      return NextResponse.json(
        {
          message: "Unauthorized: Invalid token payload",
          data: null,
          error: "INVALID_PAYLOAD",
        },
        { status: 401 }
      );
    }

    userId = decoded.userId;

    // --- 2. Connect DB & Fetch User ---
    await mongoConnect();
    const user = await userModel.findById(userId);
    if (!user) {
      return NextResponse.json(
        { message: "User not found", data: null, error: "USER_NOT_FOUND" },
        { status: 404 }
      );
    }

    // --- 3. Check NowPayments Account ID ---
    if (!user.nowPaymentAccountId) {
      console.warn(`User ${userId} does not have a nowPaymentAccountId.`);
      return NextResponse.json(
        {
          message:
            "User does not have a payment account ID linked. Returning stored balance.",
          data: { balance: user.balance, balances: {} }, // Return empty balances object
          error: "NO_PAYMENT_ACCOUNT_ID",
        },
        { status: 200 }
      );
    }

    // --- 4. Call NowPayments API ---
    const balanceResponse = await getUserBalance(user.nowPaymentAccountId);

    // Check for API error or missing result structure
    if (balanceResponse.error || !balanceResponse.data) {
      console.error(
        `Failed to fetch/parse NowPayments balance for user ${userId}:`,
        balanceResponse.message || "Missing result structure"
      );
      return NextResponse.json(
        {
          message:
            "Failed to fetch latest balance from payment provider. Returning stored balance.",
          data: { balance: user.balance, balances: {} }, // Return empty balances object
          error: "PROVIDER_API_ERROR",
        },
        { status: 502 }
      );
    }

    // --- 5. Parse Balance & Update DB ---
    // const nowPaymentsBalances = balanceResponse.data?.result?.balances; // This is now an OBJECT
    // let targetBalanceAmount = 0; // Default to 0

    // Access the balance for the primary currency (e.g., 'usdtbsc') directly by key
    // const targetCurrency = "usdtbsc"; // Or make this configurable
    // const targetBalanceData = nowPaymentsBalances?.[targetCurrency]; // Access using bracket notation

    // if (targetBalanceData && targetBalanceData.amount !== undefined) {
    //   const numericAmount = parseFloat(targetBalanceData.amount); // Amount might be number or string
    //   if (!isNaN(numericAmount)) {
    //     targetBalanceAmount = numericAmount;
    //   } else {
    //     console.warn(
    //       `Could not parse balance amount '${targetBalanceData.amount}' for user ${userId} and currency ${targetCurrency}`
    //     );
    //   }
    // } else {
    //   console.log(
    //     `No balance found for currency ${targetCurrency} for user ${userId} in NowPayments response object.`
    //   );
    // }

    // Update the user's balance field in the database if it differs
    // if (user.balance !== targetBalanceAmount) {
    //   console.log(
    //     `Updating balance for user ${userId} from ${user.balance} to ${targetBalanceAmount}`
    //   );
    //   user.balance = targetBalanceAmount;
    //   await user.save();
    // } else {
    //   console.log(
    //     `Balance for user ${userId} (${targetBalanceAmount}) is already up-to-date.`
    //   );
    // }

    // --- 6. Return Response ---
    return NextResponse.json({
      message: "User balance fetched successfully",
      data: {
        balance: user.balance, // Return the updated (or current) numeric balance for the target currency
        // balances: nowPaymentsBalances, // Return the full balances object from NowPayments
      },
      error: false,
    });
  } catch (error) {
    console.error(
      `Error fetching balance for user ID ${userId || "(unknown)"}:`,
      error
    );

    // Generic internal error
    return NextResponse.json(
      {
        message: "Internal Server Error",
        data: null,
        error: error.message || "An unknown error occurred",
      },
      { status: 500 }
    );
  }
}
