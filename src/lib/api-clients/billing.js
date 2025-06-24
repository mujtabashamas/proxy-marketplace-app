import { privateAxios } from "@/lib/axios";

// Get current billing status and payments
export const getSubscriptionStatus = async () => {
  try {
    const response = await privateAxios.get("/billing/status");
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

export const newBilling = async () => {
  try {
    const response = await privateAxios.post("/billing/new");
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

export const getCurrency = async () => {
  try {
    const response = await privateAxios.get("/billing/currency");
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

export const createPayment = async (price, currency) => {
  try {
    const response = await privateAxios.post("/billing/create-payment", {
      price,
      currency,
    });
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

export const getDeposits = async () => {
  try {
    const response = await privateAxios.get("/billing/deposits");
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

export const updatePaymentStatus = async (paymentId, status) => {
  try {
    const response = await privateAxios.post("/billing/status", {
      paymentId,
      status,
    });
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

export const purchaseDigitalProduct = async (
  productId,
  duration,
  quantity,
  proxyQuantity
) => {
  try {
    const response = await privateAxios.post(
      "/proxies/purchase-digital-product",
      {
        productId,
        duration,
        quantity,
        proxyQuantity,
      }
    );
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

export const getTransactions = async () => {
  try {
    const response = await privateAxios.get("/billing/deposits");
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};
