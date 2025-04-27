"use server";
import { publicAxios } from '../axios';
import { privateAxios } from '@/lib/axios';

// Create a subscription (purchase a package)
export const createSubscription = async (packageId) => {
  try {
    const response = await privateAxios.post('/subscription/create-subscription', { packageId });
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

// Get current subscription status (active, pending payment/transfer, etc)
export const getSubscriptionStatus = async () => {
  try {
    const response = await privateAxios.get('/subscription/status');
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

// Optionally, add more functions as new endpoints are created (cancel, renew, etc)