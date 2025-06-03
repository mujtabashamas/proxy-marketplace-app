import { publicAxios } from "../axios";
import { privateAxios } from "@/lib/axios";

export const login = async (email, password) => {
  try {
    const response = await publicAxios.post("/auth/login", { email, password });
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

export const register = async (fullName, email, password) => {
  try {
    const response = await publicAxios.post("/auth/register", {
      fullName,
      email,
      password,
    });
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

export const forgetPassword = async (email) => {
  try {
    const response = await publicAxios.post("/auth/forget-password", { email });

    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

export const resetPassword = async (resetCode, password, confirmPassword) => {
  try {
    const response = await publicAxios.post("/auth/reset-password", {
      resetCode,
      password,
      confirmPassword,
    });
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

export const verifyToken = async () => {
  try {
    const response = await privateAxios.get("/auth/verify-token");
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

export const logout = async () => {
  try {
    const response = await axios.post("http://localhost:3000/api/auth/logout");
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

export const getBalance = async () => {
  try {
    const response = await privateAxios.get("/billing/user-balance");
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

export const updatePassword = async (
  currentPassword,
  newPassword,
  newPasswordConfirm
) => {
  try {
    const response = await privateAxios.patch("/auth/update-password", {
      currentPassword,
      newPassword,
      newPasswordConfirm,
    });
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

export const updateUser = async (data) => {
  try {
    const response = await privateAxios.patch("/auth/update-profile", data);
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};
