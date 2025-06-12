import { privateAxios } from "@/lib/axios";

// --- Products ---
export const getAdminProducts = async (params = {}) => {
  try {
    const query = new URLSearchParams(params).toString();
    const url = query ? `/admin/product?${query}` : "/admin/product";
    const response = await privateAxios.get(url);
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

export const createAdminProduct = async (productData) => {
  try {
    const response = await privateAxios.post("/admin/product", productData);
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

export const updateAdminProduct = async (productId, updateData) => {
  try {
    const response = await privateAxios.put(
      `/admin/product/${productId}`,
      updateData
    );
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

export const deleteAdminProduct = async (productId) => {
  try {
    const response = await privateAxios.delete(`/admin/product/${productId}`);
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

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

export const deleteAdminUser = async (userId, password) => {
  try {
    const response = await privateAxios.delete(`/admin/user?userId=${userId}`, {
      data: { password },
    });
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

export const createAdminPort = async (portData) => {
  try {
    const response = await privateAxios.post(`/admin/port`, portData);
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

export const toggleIslisted = async (portID, isListed) => {
  try {
    const response = await privateAxios.post(`/admin/port/toggle-islisted`, {
      portID,
      isListed,
    });
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

// When adding a new port, the backend will generate unique credentials (portID, username, password, ports) if not provided.
export const updateAdminPort = async (portData) => {
  try {
    const response = await privateAxios.put(`/admin/port`, portData);
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

export const updateAdminPortBandwidth = async (portData) => {
  try {
    const response = await privateAxios.put(`/admin/port/bandwidth`, portData);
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
    const response = await privateAxios.post(`/admin/port/reset-ip`, { imei });
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

export const assignAdminPort = async (portID, userId, duration) => {
  try {
    const response = await privateAxios.post(`/admin/port/assign`, {
      portID,
      userId,
      duration,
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

export const achieveAdminPort = async (portID, archieved) => {
  try {
    const response = await privateAxios.post(`/admin/port/archieve`, {
      portID,
      archieved,
    });
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

export const achieveAdminModem = async (modemID, archieved) => {
  try {
    const response = await privateAxios.post(`/admin/modem/archieve`, {
      modemID,
      archieved,
    });
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

// --- Unassigned Servers ---
export const getAdminUnassignedServers = async () => {
  try {
    const url = "/admin/server/unassigned-servers";
    const response = await privateAxios.get(url);
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

export const updateAdminServerPorts = async (data) => {
  try {
    const response = await privateAxios.post(`/admin/server/ports`, data);
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

export const resetModemByUsb = async (imei) => {
  try {
    console.log("imei", imei);
    const response = await privateAxios.post(
      `/admin/modem/reset-by-usb`,
      {
        imei,
      },
      {
        headers: { "Content-Type": "application/json" },
      }
    );
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

export const getAdminTransactions = async (params = {}) => {
  try {
    const query = new URLSearchParams(params).toString();
    const url = query ? `/admin/transaction?${query}` : `/admin/transaction`;
    const response = await privateAxios.get(url);
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

export const getAdminAdjustments = async (params = {}) => {
  try {
    const query = new URLSearchParams(params).toString();
    const url = query ? `/admin/adjustment?${query}` : "/admin/adjustment";
    const response = await privateAxios.get(url);
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

export const achieveSelectedAdminPort = async (portIDs, archieved) => {
  try {
    const response = await privateAxios.post(`/admin/port/archieve-selected`, {
      portIDs,
      archieved,
    });
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

export const achieveSelectedAdminModem = async (modemIDs, archieved) => {
  try {
    const response = await privateAxios.post(`/admin/modem/archieve-selected`, {
      modemIDs,
      archieved,
    });
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};
