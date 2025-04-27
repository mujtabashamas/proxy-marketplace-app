"use server";
import { privateAxios } from '@/lib/axios';

// Fetch admin analytics (dashboard)
export const getAdminAnalytics = async () => {
  try {
    const response = await privateAxios.get('/admin/analytics');
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

// Fetch admin payments with optional filters (status, userId)
export const getAdminPayments = async (params = {}) => {
  try {
    const query = new URLSearchParams(params).toString();
    const url = query ? `/admin/payment?${query}` : '/admin/payment';
    const response = await privateAxios.get(url);
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

// Fetch admin transfers with optional filters (status, userId)
export const getAdminTransfers = async (params = {}) => {
  try {
    const query = new URLSearchParams(params).toString();
    const url = query ? `/admin/transfer?${query}` : '/admin/transfer';
    const response = await privateAxios.get(url);
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

// Fetch users or a specific user (by userId or email)
export const getAdminUsers = async (params = {}) => {
  try {
    const query = new URLSearchParams(params).toString();
    const url = query ? `/admin/user?${query}` : '/admin/user';
    const response = await privateAxios.get(url);
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

// Create a new user (admin only)
export const createAdminUser = async (userData) => {
  try {
    const response = await privateAxios.post('/admin/user', userData);
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

// Update a user (admin only)
export const updateAdminUser = async (userId, updateData) => {
  try {
    const response = await privateAxios.put(`/admin/user?userId=${userId}`, updateData);
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

// Delete a user (admin only)
export const deleteAdminUser = async (userId) => {
  try {
    const response = await privateAxios.delete(`/admin/user?userId=${userId}`);
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};