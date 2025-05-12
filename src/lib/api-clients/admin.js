import { privateAxios } from "@/lib/axios";

// --- Analytics ---
export const getAdminAnalytics = async () => {
  try {
    const response = await privateAxios.get("/admin/analytics");
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

// --- Payments ---
export const getAdminPayments = async (params = {}) => {
  try {
    const query = new URLSearchParams(params).toString();
    const url = query ? `/admin/payment?${query}` : "/admin/payment";
    const response = await privateAxios.get(url);
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

// --- Transfers ---
export const getAdminTransfers = async (params = {}) => {
  try {
    const query = new URLSearchParams(params).toString();
    const url = query ? `/admin/transfer?${query}` : "/admin/transfer";
    const response = await privateAxios.get(url);
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

// --- Users ---
export const getAdminUsers = async (params = {}) => {
  try {
    const query = new URLSearchParams(params).toString();
    const url = query ? `/admin/user?${query}` : "/admin/user";
    const response = await privateAxios.get(url);
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

export const createAdminUser = async (userData) => {
  try {
    const response = await privateAxios.post("/admin/user", userData);
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

export const updateAdminUser = async (userId, updateData) => {
  try {
    const response = await privateAxios.put(
      `/admin/user?userId=${userId}`,
      updateData
    );
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

export const deleteAdminUser = async (userId) => {
  try {
    const response = await privateAxios.delete(`/admin/user?userId=${userId}`);
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

// --- Servers ---
export const getAdminServerSync = async () => {
  try {
    const response = await privateAxios.get(`/admin/server/sync-all`);
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

export const getAdminServers = async (params = {}) => {
  try {
    const query = new URLSearchParams(params).toString();
    const url = query ? `/admin/server?${query}` : "/admin/server";
    const response = await privateAxios.get(url);
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

export const createAdminServer = async (serverData) => {
  try {
    const response = await privateAxios.post("/admin/server", serverData);
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

export const updateAdminServer = async (updateData) => {
  try {
    const response = await privateAxios.put(`/admin/server`, updateData);
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

export const deleteAdminServer = async (serverId) => {
  try {
    const response = await privateAxios.delete(`/admin/server?id=${serverId}`);
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

export const getAdminModems = async (params = {}) => {
  try {
    const query = new URLSearchParams(params).toString();
    const url = query ? `/admin/modem?${query}` : "/admin/modem";
    const response = await privateAxios.get(url);
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

export const rebootAdminModem = async (modemData) => {
  try {
    const response = await privateAxios.post("/admin/modem/reboot", modemData);
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

export const deleteAdminModem = async (modemId) => {
  try {
    const response = await privateAxios.delete(
      `/admin/modem?modemId=${modemId}`
    );
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

export const getAdminPorts = async (params = {}) => {
  try {
    const query = new URLSearchParams(params).toString();
    const url = query ? `/admin/port?${query}` : "/admin/port";
    const response = await privateAxios.get(url);
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

// When adding a new port, the backend will generate unique credentials (portID, username, password, ports) if not provided.
export const updateAdminPort = async (portData) => {
  try {
    const response = await privateAxios.post(`/admin/port`, portData);
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

export const deleteAdminPort = async (portID) => {
  try {
    const response = await privateAxios.delete(`/admin/port?portID=${portID}`);
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

export const resetAdminPortIP = async (imei) => {
  try {
    const response = await privateAxios.post(`/admin/port/reset-ip`, imei);
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

export const assignAdminPort = async (portID, userId) => {
  try {
    const response = await privateAxios.post(`/admin/port/assign`, {
      portID,
      userId,
    });
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

export const updateAdminUserBalance = async () => {
  try {
    const response = await privateAxios.get(`/admin/get-users-balance`);
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

// --- Settings ---
// Get admin settings (pricing and default bandwidth/quota)
export const getAdminSettings = async () => {
  try {
    const response = await privateAxios.get("/admin/setting");
    // returns { pricing, defaultSettings }
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

// Update admin settings (pricing and default bandwidth/quota)
export const updateAdminSettings = async (settings) => {
  try {
    // settings can include: daily, weekly, monthly, uploadLimit, downloadLimit, quota
    const response = await privateAxios.patch("/admin/setting", settings);
    // returns { pricing, defaultSettings }
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};
