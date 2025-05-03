import axios from "axios";
import qs from "qs";

const BASE_URL = "http://example.com:38080";
const USERNAME = "proxy";
const PASSWORD = "proxy";
// Auth config
const auth = {
  username: USERNAME,
  password: PASSWORD,
};

export async function listModems() {
  try {
    const response = await axios.get(`${BASE_URL}/apix/show_status_json`, {
      auth: {
        username: USERNAME,
        password: PASSWORD,
      },
    });

    return {
      message: "Modems list fetched successfully",
      data: response.data,
      error: null,
    };
  } catch (error) {
    console.error("Error listing modems:", error.message);
    return {
      message: "Unable to fetch modem list",
      data: null,
      error: error.message,
    };
  }
}

export async function listActivePorts() {
  try {
    const res = await axios.get(`${BASE_URL}/apix/list_ports_json`, {
      auth,
    });
    return {
      message: "Active ports fetched successfully",
      data: res.data,
      error: null,
    };
  } catch (error) {
    console.error("Error listing active ports:", error.message);
    return {
      message: "Unable to fetch active ports",
      data: null,
      error: error.message,
    };
  }
}

export async function getModemStatus(arg) {
  try {
    const res = await axios.get(
      `${BASE_URL}/apix/show_single_status_json?arg=${arg}`,
      {
        auth,
      }
    );
    return {
      message: "Modem status fetched successfully",
      data: res.data,
      error: null,
    };
  } catch (error) {
    console.error("Error getting modem status:", error.message);
    return {
      message: "Unable to fetch modem status",
      data: null,
      error: error.message,
    };
  }
}

export async function resetIP({ imei, nick }) {
  try {
    const endpoint = imei
      ? `${BASE_URL}/apix/reset_modem_by_imei?IMEI=${imei}`
      : `${BASE_URL}/apix/reset_modem_by_nick?NICK=${nick}`;
    const res = await axios.get(endpoint, { auth });
    return {
      message: "IP reset successfully",
      data: res.data,
      error: null,
    };
  } catch (error) {
    console.error("Error resetting IP:", error.message);
    return {
      message: "Failed to reset IP",
      data: null,
      error: error.message,
    };
  }
}

export async function rebootModem(imei) {
  if (!imei) {
    return {
      message: "IMEI is required",
      data: null,
      error: "Missing IMEI",
    };
  }

  const username = "proxy";
  const password = "proxy";
  const authHeader = `Basic ${Buffer.from(`${username}:${password}`).toString(
    "base64"
  )}`;

  try {
    const url = `${BASE_URL}/modem/reboot?imei=${encodeURIComponent(imei)}`;

    const res = await axios.get(url, {
      headers: {
        Authorization: authHeader,
        Accept: "application/json",
      },
      maxRedirects: 0, // optional: don't follow redirects unless you want to
    });

    return {
      message: "Modem reboot triggered",
      data: res.data,
      error: null,
    };
  } catch (error) {
    console.error("Error rebooting modem:", error.message);

    // Special handling if it's a 302 redirect (job created)
    if (error.response && error.response.status === 302) {
      const jobUrl = error.response.headers.location;
      return {
        message: "Modem reboot started (redirected)",
        data: { jobUrl },
        error: null,
      };
    }

    return {
      message: "Failed to reboot modem",
      data: null,
      error: error.message,
    };
  }
}

// 1. Read bandwidth stats fconst reboot = await ProxySDK.rebootModem({ imei: "351561166078960" });
// console.log("\nReboot Result:", JSON.stringify(reboot, null, 2));or a port
export async function getPortBandwidth(portID, start = null, end = null) {
  try {
    let res;
    if (start && end) {
      res = await axios.get(
        `${BASE_URL}/apix/get_counters_port?PORTID=${portID}&START=${start}&END=${end}`,
        { auth }
      );
    } else {
      res = await axios.get(
        `${BASE_URL}/apix/bandwidth_report_json?arg=${portID}`,
        { auth }
      );
    }
    return {
      message: "Port bandwidth fetched successfully",
      data: res.data,
      error: null,
    };
  } catch (error) {
    console.error("Error getting port bandwidth:", error.message);
    return {
      message: "Failed to fetch port bandwidth",
      data: null,
      error: error.message,
    };
  }
}

// 2. Get IP rotation log
export async function getIPRotationLog(arg) {
  try {
    const res = await axios.get(
      `${BASE_URL}/apix/get_rotation_log?arg=${arg}`,
      {
        auth,
      }
    );
    return {
      message: "IP rotation log fetched successfully",
      data: res.data,
      error: null,
    };
  } catch (error) {
    console.error("Error getting IP rotation log:", error.message);
    return {
      message: "Failed to fetch IP rotation log",
      data: null,
      error: error.message,
    };
  }
}

// 3. Apply settings to modem
export async function applyModemSettings(imei) {
  try {
    const res = await axios.post(
      `${BASE_URL}/modem/settings`,
      `imei=${encodeURIComponent(imei)}`, // Send as form data
      {
        auth,
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      }
    );
    return {
      message: "Modem settings applied successfully",
      data: res.data,
      error: null,
    };
  } catch (error) {
    console.error("Error applying modem settings:", error.message);
    return {
      message: "Failed to apply modem settings",
      data: null,
      error: error.message,
    };
  }
}

// 4. Apply settings to a port
export async function applyPortSettings(portID) {
  try {
    const res = await axios.get(`${BASE_URL}/apix/apply_port?arg=${portID}`, {
      auth,
    });
    return {
      message: "Port settings applied successfully",
      data: res.data,
      error: null,
    };
  } catch (error) {
    console.error("Error applying port settings:", error.message);
    return {
      message: "Failed to apply port settings",
      data: null,
      error: error.message,
    };
  }
}

// 5. Purge a port
export async function purgePort(portID) {
  try {
    const res = await axios.get(`${BASE_URL}/apix/purge_port?arg=${portID}`, {
      auth,
    });
    return {
      message: "Port purged successfully",
      data: res.data,
      error: null,
    };
  } catch (error) {
    console.error("Error purging port:", error.message);
    return {
      message: "Failed to purge port",
      data: null,
      error: error.message,
    };
  }
}

// 6. Store a port in MongoDB
export async function storePort(portData) {
  try {
    const res = await axios.post(
      `${BASE_URL}/crud/store_port`,
      qs.stringify({ data: JSON.stringify(portData) }),
      {
        auth,
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
      }
    );

    return {
      message: "Port stored successfully",
      data: res.data,
      error: null,
    };
  } catch (error) {
    console.error("Error storing port:", error.message);
    return {
      message: "Failed to store port",
      data: null,
      error: error.message,
    };
  }
}

// 7. Get top hosts from a port
export async function getTopHosts(portID) {
  try {
    if (!portID) {
      return {
        message: "Port ID is required",
        data: null,
        error: "Missing Port ID",
      };
    }

    const res = await axios.get(`${BASE_URL}/apix/top_hosts?arg=${portID}`, {
      auth,
    });

    return {
      message: "Top hosts fetched successfully",
      data: res.data,
      error: null,
    };
  } catch (error) {
    console.error("Error getting top hosts:", error.message);
    return {
      message: "Failed to fetch top hosts",
      data: null,
      error: error.message,
    };
  }
}
