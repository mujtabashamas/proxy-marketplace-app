import { privateAxios } from '@/lib/axios';

// Create a subscription (purchase a package)
export const createSubscription = async (packageId) => {
  try {
    const response = await privateAxios.post('/billing/create-subscription', { packageId });
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

// Get current subscription status (active, pending payment/transfer, etc)
export const getSubscriptionStatus = async () => {
  try {
    const response = await privateAxios.get('/billing/status');
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

export const newBilling = async () => {
  try {
    const response = await privateAxios.post('/billing/new');
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};