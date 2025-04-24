"use server";
import { cookies } from "next/headers";
import { publicAxios } from '../axios';
import { privateAxios } from '@/lib/axios';

export const login = async (email, password) => {
  try {
    const response = await publicAxios.post('/auth/login', { email, password });
    if (!response.data) {
      return null;
    }

    return response.data;
  } catch (error) {
    return null;
  }
};

export const register = async (username, email, password) => {
  try {
    const response = await publicAxios.post('/auth/register', { fullName, email, password });
    if (!response.data) {
      return null;
    }

    return response.data;
  } catch (error) {
    return null;
  }
};


export const forgetPassword = async (email) => {
  try {
    const response = await publicAxios.post('/auth/forget-password', { email });

    if (!response.data) {
      return null;
    }

    return response.data;
  } catch (error) {
    return null;
  }
};

export const resetPassword = async (resetCode, password, confirmPassword) => {
  try {
    const response = await publicAxios.post('/auth/reset-password', { resetCode, password, confirmPassword });
    if (!response.data) {
      return null;
    }

    return response.data;
  } catch (error) {
    return null;
  }
};

export const verifyToken = async () => {

  try {
    const response = await privateAxios.get('/auth/verify-token');
    if (!response.data) {
      return null;
    }
    return response.data;
  } catch (error) {
    return null;
  }
};


export const logout = async () => {
  try {
    const response = await privateAxios.post('/auth/logout');
    if (!response.data) {
      return null;
    }
    return response.data;
  } catch (error) {
    return null;
  }
};

