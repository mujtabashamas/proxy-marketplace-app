import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { NextResponse } from "next/server";
import axios from "axios";

const NOW_PAYMENTS_EMAIL = process.env.NOW_PAYMENTS_EMAIL;
const NOW_PAYMENTS_PASSWORD = process.env.NOW_PAYMENTS_PASSWORD;
const NOW_PAYMENTS_BASE_URL = "https://api.nowpayments.io/v1";
const NOW_PAYMENTS_API_KEY = process.env.NOW_PAYMENTS_API_KEY;
const NOW_PAYMENT_PARTNER_ID = process.env.NOWPAYMENTS_ID;
const APP_URL = process.env.NEXT_PUBLIC_APP_URL;

export const getCurrentUser = async (req) => {
  try {
    const cookieStore = await cookies();
    const auth_token = cookieStore.get("auth_token")?.value;

    if (!auth_token) {
      return NextResponse.json(
        { message: "Unauthorized", data: null, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const decoded = jwt.verify(auth_token, process.env.JWT_SECRET);

    return decoded;
  } catch (error) {
    console.log("Error getting current user", error);
    return null;
  }
};

export const getNowPaymentsToken = async (req) => {
  // Get token for NOWPayments
  try {
    const { data: authData } = await axios.post(
      `${NOW_PAYMENTS_BASE_URL}/auth`,
      {
        email: NOW_PAYMENTS_EMAIL,
        password: NOW_PAYMENTS_PASSWORD,
      },
      {
        headers: { "Content-Type": "application/json" },
      }
    );
    const token = authData.token;

    return token;
  } catch (error) {
    console.log("Error getting NOWPayments token", error);
    return null;
  }
};

export const createSubPartnerAccount = async (user, token) => {
  try {
    const { data: createAccData } = await axios.post(
      `${NOW_PAYMENTS_BASE_URL}/sub-partner/balance`,
      {
        name: `${user.fullName.slice(0, 20)}_${user._id.toString().slice(-8)}`,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );

    const accountId = createAccData.result?.id;
    if (!accountId) {
      return NextResponse.json(
        { message: "Account ID not returned", data: null, error: true },
        { status: 400 }
      );
    }

    return accountId;
  } catch (error) {
    console.log("Error creating sub-partner account", error);
    return null;
  }
};

export const getUserBalance = async (user) => {
  try {
    const { data: balanceData } = await axios.get(
      `${NOW_PAYMENTS_BASE_URL}/sub-partner/balance/${user.nowPaymentAccountId}`,
      {
        headers: {
          "x-api-key": NOW_PAYMENTS_API_KEY,
        },
      }
    );

    const userBalance = balanceData.result?.balances?.usddtrc20?.amount ?? 0;

    console.log("userBalance", userBalance);

    return userBalance;
  } catch (error) {
    console.log("Error getting user balance", error);
    return null;
  }
};

export const createTransfer = async (user, token, price) => {
  try {
    const { data: transferResp } = await axios.post(
      `${NOW_PAYMENTS_BASE_URL}/sub-partner/transfer`,
      {
        currency: "trx", // Or whatever currency you're using
        amount: price, // Or the amount of credits
        from_id: user.nowPaymentAccountId, // The user's NowPayments account ID
        to_id: NOW_PAYMENT_PARTNER_ID, // YOUR NowPayments account ID
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );

    return transferResp;
  } catch (error) {
    console.log("Error creating transfer", error);
    return null;
  }
};

export const getTransfer = async (transferId, token) => {
  try {
    const transferResp = await axios.get(
      `https://api.nowpayments.io/v1/sub-partner/transfer/${transferId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return transferResp;
  } catch (error) {
    console.log("Error getting transfer", error);
    return null;
  }
};

export const createPayment = async (user, token, price) => {
  try {
    console.log("amount :", price);

    const { data: paymentResp } = await axios.post(
      `${NOW_PAYMENTS_BASE_URL}/sub-partner/payment`,
      {
        currency: "trx",
        amount: price,
        sub_partner_id: user.nowPaymentAccountId,
        is_fixed_rate: false,
        is_fee_paid_by_user: false,
        ipn_callback_url: `${APP_URL}/webhook/payment`, // Adjust to your actual callback URL
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "x-api-key": NOW_PAYMENTS_API_KEY,
          "Content-Type": "application/json",
        },
      }
    );

    return paymentResp;
  } catch (error) {
    console.log("Error creating payment", error.response.data);
    return null;
  }
};

// Write off funds from a user's account to master account
export const writeOffFromSubPartner = async ({ sub_partner_id, amount, currency = "trx" }, token) => {
  try {
    const { data: writeOffResp } = await axios.post(
      `${NOW_PAYMENTS_BASE_URL}/sub-partner/write-off`,
      {
        currency,
        amount,
        sub_partner_id,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );
    return writeOffResp;
  } catch (error) {
    console.log("Error writing off funds", error?.response?.data || error);
    return null;
  }
};
