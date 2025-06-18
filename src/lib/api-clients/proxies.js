import { privateAxios } from "@/lib/axios";

export const getProxies = async () => {
  try {
    const response = await privateAxios.get("/proxies");
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

export const getProxyInfo = async (portID) => {
  try {
    const response = await privateAxios.get(`/user/port?portID=${portID}`);
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

export const updateProxy = async (data) => {
  try {
    console.log("data", data);
    const response = await privateAxios.post(`/user/port`, {
      portID: data.portID,
      IMEI: data.IMEI,
      portName: data.portName,
      proxy_login: data.proxy_login,
      http_port: data.http_port,
      socks_port: data.socks_port,
      proxy_password: data.proxy_password,
      white_list: data.white_list,
      OS: data.OS,
    });
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

export const resetProxy = async (IMEI) => {
  try {
    console.log("IMEI", IMEI);
    const response = await privateAxios.post(
      `/user/port/reset-ip`,
      { imei: IMEI },
      {
        headers: { "Content-Type": "application/json" },
      }
    );
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

export const confirmRotationTimer = async (
  rotationTimerProxy,
  rotationTime
) => {
  try {
    const response = await privateAxios.post(`/proxies/rotation-timer`, {
      id: rotationTimerProxy._id,
      IMEI: rotationTimerProxy.modemId?.imei,
      name: rotationTimerProxy.modemName || rotationTimerProxy.modemId?.nick,
      rotationTime: rotationTime,
    });
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

export const updateSubscription = async (productId, duration, quantity) => {
  try {
    const response = await privateAxios.post(`/proxies/extend-subscription`, {
      productId,
      duration,
      quantity,
    });
    return response.data;
  } catch (error) {
    return error?.response?.data || "Something went wrong";
  }
};

export const resetModemByUsb = async (imei) => {
  try {
    console.log("imei", imei);
    const response = await privateAxios.post(
      `/user/port/reset-by-usb`,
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
