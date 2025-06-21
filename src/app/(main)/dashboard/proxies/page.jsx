"use client";
import React from "react";
import Sidebar from "@/components/dashboard/sidebar";
import { useEffect, useState } from "react";
import { toast } from "@/components/ui/sonner";
import {
  getProxies,
  getProxyInfo,
  updateProxy,
  resetProxy,
  confirmRotationTimer,
  updateSubscription,
  resetModemByUsb,
} from "@/lib/api-clients/proxies";

import { FiLoader } from "react-icons/fi";

const RotationTimerModal = ({ proxy, loading, error, onClose, onConfirm }) => {
  const [rotationTime, setRotationTime] = useState(
    proxy.rotationIntervalMinutes
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    try {
      await onConfirm(rotationTime);
      setSuccess(true);
      // Auto-close after 2 seconds on success
      setTimeout(() => {
        onClose();
      }, 2000);
    } catch (err) {
      console.error("Failed to set rotation timer:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!proxy) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-[#181d28] rounded-lg p-6 max-w-md w-full">
        <div className="flex justify-between items-center mb-6 border-b border-gray-700 pb-4">
          <h3 className="text-xl font-bold text-white">
            Set IP Rotation Timer
          </h3>
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="text-gray-400 hover:text-white disabled:opacity-50"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <div className="mb-6">
          <p className="text-gray-300 mb-4">
            Set automatic IP rotation for:{" "}
            <span className="font-semibold text-white">
              {proxy.name || proxy.modemId?.nick || "Proxy"}
            </span>
          </p>

          <form onSubmit={handleSubmit}>
            <div className="mb-6">
              <label className="block text-gray-300 mb-2">
                Rotation Interval (minutes)
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min="0"
                  max="60"
                  step="1"
                  value={rotationTime}
                  onChange={(e) => setRotationTime(parseInt(e.target.value))}
                  className="flex-1 h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                  disabled={isSubmitting}
                />
                <span className="bg-[#23293a] px-3 py-2 rounded-md text-white min-w-[70px] text-center">
                  {rotationTime === 0 ? "Off" : `${rotationTime}m`}
                </span>
              </div>
              <p className="text-gray-400 text-sm mt-2">
                {rotationTime === 0
                  ? "Automatic rotation will be disabled"
                  : `IP will rotate every ${rotationTime} minute${
                      rotationTime === 1 ? "" : "s"
                    }`}
              </p>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-900/30 border border-red-700 rounded-md text-red-300 text-sm">
                {error}
              </div>
            )}

            {success && (
              <div className="mb-4 p-3 bg-green-900/30 border border-green-700 rounded-md text-green-300 text-sm flex items-center gap-2">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
                Rotation timer{" "}
                {rotationTime === 0 ? "disabled" : "set successfully"}!
              </div>
            )}

            <div className="flex justify-end gap-3 mt-6">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <svg
                      className="animate-spin h-4 w-4"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Saving...
                  </>
                ) : (
                  "Save Settings"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default function ProxiesPage() {
  const [proxies, setProxies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [viewDetails, setViewDetails] = useState(null);
  const [viewLoading, setViewLoading] = useState(false);
  const [viewError, setViewError] = useState(null);
  const [editProxy, setEditProxy] = useState(null);
  const [resetIpProxy, setResetIpProxy] = useState(null);
  const [monthlyUsage, setMonthlyUsage] = useState(null);
  const [usageLoading, setUsageLoading] = useState(false);
  const [monthlyIn, setMonthlyIn] = useState(null);
  const [monthlyOut, setMonthlyOut] = useState(null);
  const [search, setSearch] = useState("");
  const [selectedDuration, setSelectedDuration] = useState(null);
  const [extensionQuantity, setExtensionQuantity] = useState(1);
  const [showConfirmation, setShowConfirmation] = useState(false);

  const [buyModal, setBuyModal] = useState({ open: false, proxy: null });
  const [purchaseLoading, setPurchaseLoading] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [usbResetProxy, setUsbResetProxy] = useState(null);
  const [usbResetStep, setUsbResetStep] = useState(0);
  const [usbResetLoading, setUsbResetLoading] = useState(false);
  const [usbResetError, setUsbResetError] = useState(null);
  const [showNickname, setShowNickname] = useState({});
  const [rotationTimerProxy, setRotationTimerProxy] = useState(null);
  const [rotationTimerError, setRotationTimerError] = useState(null);
  const [resetIpLoading, setResetIpLoading] = useState(false);
  useEffect(() => {
    setLoading(true);
    getProxies()
      .then((res) => {
        if (res.error) throw new Error(res.message);
        setProxies(res.data.UserProducts);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  // Fetch monthly usage after proxies are loaded
  useEffect(() => {
    if (!loading && proxies.length > 0) {
      setUsageLoading(true);
      Promise.all(
        proxies.map((proxy) =>
          proxy.portID ? getProxyInfo(proxy.portID) : Promise.resolve(null)
        )
      )
        .then((results) => {
          let total = 0;
          let inSum = 0;
          let outSum = 0;
          results.forEach((res) => {
            if (res && res.data && res.data.bandwidth) {
              const inVal = res.data.bandwidth.bandwidth_bytes_month_in;
              const outVal = res.data.bandwidth.bandwidth_bytes_month_out;

              inSum += Number(inVal.split(" ")[0]);
              outSum += Number(outVal.split(" ")[0]);
              total += inSum + outSum;
            }
          });
          console.log(total, inSum, outSum);
          setMonthlyUsage(total);
          setMonthlyIn(inSum);
          setMonthlyOut(outSum);
        })
        .catch(() => {
          setMonthlyUsage(0);
          setMonthlyIn(0);
          setMonthlyOut(0);
        })
        .finally(() => setUsageLoading(false));
    } else if (!loading && proxies.length === 0) {
      setMonthlyUsage(0);
      setMonthlyIn(0);
      setMonthlyOut(0);
    }
  }, [loading, proxies]);

  const handleEdit = (proxy) => setEditProxy(proxy);
  const handleResetIp = (proxy) => setResetIpProxy(proxy);

  const handleView = async (proxy) => {
    setViewLoading(true);
    setViewError(null);
    setViewDetails(null);
    try {
      const res = await getProxyInfo(proxy.portID);
      setViewDetails(res.data);
      if (res.error) throw new Error(res.message);
    } catch (e) {
      setViewError(e.message);
    } finally {
      setViewLoading(false);
    }
  };

  const getdomainView = async (proxy) => {
    try {
      const res = await getProxyInfo(proxy.portID);
      return res.data;
      if (res.error) throw new Error(res.message);
    } catch (e) {
      setViewError(e.message);
    }
  };

  // Helper to compute stats
  const activeCount = proxies.filter(
    (p) => p.status === "active" || p.isListed
  ).length;
  // For demo, assume all proxies are running if active
  const runningCount = activeCount;
  // Monthly traffic: sum of bandwidth_bytes_month_in + bandwidth_bytes_month_out
  const monthlyTraffic = proxies.reduce((sum, p) => {
    const inVal = p.bandwidth?.bandwidth_bytes_month_in || 0;
    const outVal = p.bandwidth?.bandwidth_bytes_month_out || 0;
    return sum + inVal + outVal;
  }, 0);

  // Helper to re-fetch proxies (for child components)
  const fetchProxies = async () => {
    setLoading(true);
    try {
      const res = await getProxies();
      if (res.error) throw new Error(res.message);
      setProxies(res.data.UserProducts);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Filter proxies by search
  const filteredProxies = proxies.filter((proxy) => {
    const q = search.toLowerCase();
    return (
      proxy.portName?.toLowerCase().includes(q) ||
      proxy.portUID?.toLowerCase().includes(q) ||
      proxy.username?.toLowerCase().includes(q)
    );
  });

  const calculateNewExpiryDate = () => {
    if (!buyModal.proxy || !selectedDuration || !extensionQuantity) return null;

    const currentExpiry = buyModal.proxy.expiry
      ? new Date(buyModal.proxy.expiry)
      : new Date();
    const newExpiry = new Date(currentExpiry);

    if (selectedDuration === "daily") {
      newExpiry.setDate(newExpiry.getDate() + extensionQuantity);
    } else if (selectedDuration === "weekly") {
      newExpiry.setDate(newExpiry.getDate() + extensionQuantity * 7);
    } else if (selectedDuration === "monthly") {
      newExpiry.setDate(newExpiry.getDate() + extensionQuantity * 30);
    }

    return newExpiry;
  };

  const handleReset = async () => {
    setResetIpLoading(true);
    try {
      const imei =
        resetIpProxy.modemId?.imei || resetIpProxy.IMEI || resetIpProxy.imei;
      const res = await resetProxy(imei);
      console.log("res", res);
      if (res.success) {
        toast.success("IP reset successfully!", {
          style: {
            background: "#1e2233",
            color: "#fff",
          },
        });
        fetchProxies();
        setResetIpProxy(null);
      } else {
        toast.error(res.error || res.message || "Failed to reset IP");
      }
    } catch (e) {
      toast.error(e.message);
    } finally {
      setResetIpLoading(false);
    }
  };

  const calculateTotalPrice = () => {
    if (!buyModal.proxy || !selectedDuration || !extensionQuantity) return 0;

    const basePrice =
      buyModal.proxy.productId?.pricing?.[selectedDuration] || 0;
    return (basePrice * extensionQuantity).toFixed(2);
  };

  const handleProceedToBuy = () => {
    if (!buyModal.proxy) return;
    if (!selectedDuration) {
      toast.error("Please select a duration", {
        style: {
          background: "#1e2233",
          color: "#fff",
        },
      });
      return;
    }
    if (extensionQuantity < 1) {
      toast.error("Quantity must be at least 1", {
        style: {
          background: "#1e2233",
          color: "#fff",
        },
      });
      return;
    }
    setShowConfirmation(true);
  };

  const handleConfirmBuy = async () => {
    if (!buyModal.proxy) return;
    if (!selectedDuration || extensionQuantity < 1) {
      setShowConfirmation(false);
      return;
    }
    setPurchaseLoading(true);
    try {
      const res = await updateSubscription(
        buyModal.proxy._id,
        selectedDuration,
        extensionQuantity
      );
      if (res.error) throw new Error(res.message);

      toast.success("Subscription extended successfully!", {
        style: {
          background: "#1e2233",
          color: "#fff",
        },
      });

      setTimeout(() => {
        setShowToast(false);
        setBuyModal({ open: false, proxy: null });
        setSelectedDuration(null);
        setExtensionQuantity(1);
        setShowConfirmation(false);
        // Refresh the proxies list
        fetchProxies();
      }, 1500);
    } catch (err) {
      toast.error(err.message || "Failed to extend subscription", {
        style: {
          background: "#1e2233",
          color: "#fff",
        },
      });
    } finally {
      setPurchaseLoading(false);
    }
  };

  // Handler to start USB reset process
  const handleUsbReset = (proxy) => {
    setUsbResetProxy(proxy);
    setUsbResetStep(1);
    setUsbResetError(null);
  };

  const handleRotationTimer = (proxy) => {
    setRotationTimerProxy(proxy);
    setRotationTimerStep(1);
    setRotationTimerError(null);
  };

  const confirmRotationTime = async (rotationTime) => {
    try {
      const response = await confirmRotationTimer(
        rotationTimerProxy,
        rotationTime
      );

      if (response.error) {
        throw new Error(response.message || "Failed to set rotation timer");
      }

      toast.success("Rotation timer set successfully!", {
        style: {
          background: "#1e2233",
          color: "#fff",
        },
      });

      // Update the local state to reflect the change
      setProxies((prevProxies) =>
        prevProxies.map((p) =>
          p._id === rotationTimerProxy._id
            ? { ...p, rotationTimer: rotationTime }
            : p
        )
      );

      // return response;
    } catch (error) {
      console.error("Rotation timer error:", error);
      toast.error(error.message || "Failed to set rotation timer", {
        style: {
          background: "#1e2233",
          color: "#fff",
        },
      });
      throw error; // Re-throw to be handled by the modal
    }
  };

  // Handler for confirmation steps
  const confirmUsbReset = async () => {
    if (usbResetStep === 1) {
      setUsbResetStep(2);
    } else if (usbResetStep === 2 && usbResetProxy) {
      setUsbResetLoading(true);
      setUsbResetError(null);
      try {
        const imei =
          usbResetProxy.modemId?.imei ||
          usbResetProxy.IMEI ||
          usbResetProxy.imei;
        const res = await resetModemByUsb(imei);
        if (res.data) {
          toast.success("USB reset triggered successfully!", {
            style: { background: "#1e2233", color: "#fff" },
          });
          setUsbResetProxy(null);
          setUsbResetStep(0);
        } else {
          setUsbResetError(res.message || "Failed to reset via USB");
        }
      } catch (e) {
        setUsbResetError(e.message);
      } finally {
        setUsbResetLoading(false);
      }
    }
  };

  const closeUsbReset = () => {
    setUsbResetProxy(null);
    setUsbResetStep(0);
    setUsbResetError(null);
  };

  return (
    <div className="flex h-screen w-screen bg-gradient-to-br from-[#181d28] to-[#23293a] text-white overflow-hidden">
      <Sidebar />
      <main className="flex-1 flex flex-col min-h-screen px-12 py-10 overflow-y-auto">
        <header className="flex items-center justify-between mb-10">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight mb-1">
              Proxies
            </h2>
            <p className="text-gray-400 text-base">
              Manage and view your proxy inventory
            </p>
          </div>
          <div className="flex gap-3">
            <input
              type="text"
              placeholder="Search proxies..."
              className="bg-[#23293a] border-none rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#ff7043]"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </header>
        <section className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          <div className="bg-[#1e2233] rounded-2xl p-6 shadow-lg flex flex-col gap-2 border border-[#23293a]">
            <span className="text-[#ff7043] font-bold text-lg">
              Total Proxies
            </span>
            <span className="text-3xl font-bold">
              {loading ? "--" : proxies.length}
            </span>
            <span className="text-gray-400">Configured</span>
          </div>
          <div className="bg-[#1e2233] rounded-2xl p-6 shadow-lg flex flex-col gap-2 border border-[#23293a]">
            <span className="text-[#ff7043] font-bold text-lg">Active</span>
            <span className="text-3xl font-bold">
              {loading ? "--" : activeCount}
            </span>
            <span className="text-gray-400">Currently Running</span>
          </div>
          <div className="bg-[#1e2233] rounded-2xl p-6 shadow-lg flex flex-col gap-2 border border-[#23293a]">
            <span className="text-[#ff7043] font-bold text-lg">Usage</span>
            {usageLoading ? (
              <span className="flex items-center justify-center h-16">
                <svg
                  className="animate-spin h-6 w-6 text-orange-400 inline-block"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
              </span>
            ) : (
              <>
                <span className="block text-lg font-semibold text-green-300">
                  Current Month In:{" "}
                  {monthlyIn !== null ? monthlyIn.toFixed(2) + " KB" : "--"}
                </span>
                <span className="block text-lg font-semibold text-blue-300">
                  Current Month Out:{" "}
                  {monthlyOut !== null ? monthlyOut.toFixed(2) + " KB" : "--"}
                </span>
                <span className="block text-lg font-semibold text-gray-400">
                  Total:{" "}
                  {monthlyUsage !== null
                    ? monthlyUsage.toFixed(2) + " KB"
                    : "--"}
                </span>
              </>
            )}
            <span className="text-gray-400 mt-1">Monthly Traffic</span>
          </div>
        </section>
        <section className="flex-1 bg-[#181d28]/70 rounded-2xl shadow-xl p-8 border border-[#23293a] min-h-[300px] flex flex-col">
          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-900/50 text-red-300">
              <div className="flex items-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 mr-2"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                    clipRule="evenodd"
                  />
                </svg>
                {error}
              </div>
            </div>
          )}
          {loading ? (
            <span className="text-gray-400 text-lg">Loading proxies...</span>
          ) : proxies.length === 0 ? (
            <div className="flex justify-center items-center h-48">
              <span className="text-gray-400 text-lg">No proxies found</span>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-700">
                <thead>
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      IP Address
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      HTTP
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      SOCKS5
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      User
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Pass
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      API Link
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Expires
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-700">
                  {filteredProxies.map((proxy) => (
                    <tr key={proxy._id} className="hover:bg-[#23293a]/50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-mono">
                        <div
                          className="cursor-pointer"
                          onClick={() => {
                            setShowNickname((prev) => ({
                              ...prev,
                              [proxy._id]: !prev[proxy._id],
                            }));
                          }}
                        >
                          {showNickname[proxy._id]
                            ? proxy.serverId?.nickname || proxy.serverId?.url
                            : proxy.serverId?.url
                            ? new URL(
                                proxy.serverId.url.startsWith("http")
                                  ? proxy.serverId.url
                                  : `http://${proxy.serverId.url}`
                              ).hostname
                            : "--"}
                        </div>
                      </td>
                      <td
                        className="px-6 py-4 whitespace-nowrap text-sm font-mono cursor-pointer hover:underline"
                        onClick={async () => {
                          try {
                            const viewDetail = await getdomainView(proxy);
                            let textToCopy =
                              viewDetail.port?.result?.http_creds;
                            if (proxy.serverId?.nickname) {
                              let url = textToCopy.split(":");
                              url[0] = proxy.serverId.nickname;
                              textToCopy = url.join(":");
                            }
                            if (textToCopy) {
                              try {
                                await navigator.clipboard.writeText(textToCopy);
                                toast.success(
                                  "HTTP creds copied to clipboard!",
                                  {
                                    style: {
                                      background: "#1e2233",
                                      color: "#fff",
                                    },
                                  }
                                );
                              } catch (clipboardError) {
                                // Create a temporary textarea element
                                const textarea =
                                  document.createElement("textarea");
                                textarea.value = textToCopy;
                                textarea.style.position = "fixed";
                                textarea.style.opacity = "0";
                                document.body.appendChild(textarea);
                                textarea.focus();
                                textarea.select();

                                try {
                                  document.execCommand("copy");
                                  toast.success(
                                    "HTTP creds copied to clipboard!",
                                    {
                                      style: {
                                        background: "#1e2233",
                                        color: "#fff",
                                      },
                                    }
                                  );
                                } catch (fallbackError) {
                                  toast.error(
                                    "Failed to copy. Please try again.",
                                    {
                                      style: {
                                        background: "#1e2233",
                                        color: "#fff",
                                      },
                                    }
                                  );
                                } finally {
                                  document.body.removeChild(textarea);
                                }
                              }
                            } else {
                              toast.error("No HTTP creds available to copy.", {
                                style: {
                                  background: "#1e2233",
                                  color: "#fff",
                                },
                              });
                            }
                          } catch (error) {
                            toast.error("Failed to fetch credentials.", {
                              style: {
                                background: "#1e2233",
                                color: "#fff",
                              },
                            });
                          }
                        }}
                      >
                        {proxy.portHttp || "--"}
                      </td>

                      <td
                        className="px-6 py-4 whitespace-nowrap text-sm font-mono cursor-pointer hover:underline"
                        onClick={async () => {
                          try {
                            const viewDetail = await getdomainView(proxy);
                            let textToCopy = `${viewDetail?.port?.result?.socks5_creds}`;
                            if (proxy.serverId?.nickname) {
                              let url = textToCopy.split(":");
                              url[0] = proxy.serverId.nickname;
                              textToCopy = url.join(":");
                            }
                            if (textToCopy) {
                              try {
                                await navigator.clipboard.writeText(textToCopy);
                                toast.success(
                                  "SOCKS5 creds copied to clipboard!",
                                  {
                                    style: {
                                      background: "#1e2233",
                                      color: "#fff",
                                    },
                                  }
                                );
                              } catch (clipboardError) {
                                // Create a temporary textarea element
                                const textarea =
                                  document.createElement("textarea");
                                textarea.value = textToCopy;
                                textarea.style.position = "fixed";
                                textarea.style.opacity = "0";
                                document.body.appendChild(textarea);
                                textarea.focus();
                                textarea.select();

                                try {
                                  document.execCommand("copy");
                                  toast.success(
                                    "SOCKS5 creds copied to clipboard!",
                                    {
                                      style: {
                                        background: "#1e2233",
                                        color: "#fff",
                                      },
                                    }
                                  );
                                } catch (fallbackError) {
                                  toast.error(
                                    "Failed to copy. Please try again.",
                                    {
                                      style: {
                                        background: "#1e2233",
                                        color: "#fff",
                                      },
                                    }
                                  );
                                } finally {
                                  document.body.removeChild(textarea);
                                }
                              }
                            } else {
                              toast.error(
                                "No SOCKS5 creds available to copy.",
                                {
                                  style: {
                                    background: "#1e2233",
                                    color: "#fff",
                                  },
                                }
                              );
                            }
                          } catch (error) {
                            toast.error("Failed to fetch credentials.", {
                              style: {
                                background: "#1e2233",
                                color: "#fff",
                              },
                            });
                          }
                        }}
                      >
                        {proxy.portSocks5 || "--"}
                      </td>

                      {/* <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            proxy.isListed
                              ? "bg-green-900 text-green-300"
                              : "bg-gray-700 text-gray-300"
                          }`}
                        >
                          {proxy.isListed ? "Listed" : "Unlisted"}
                        </span>
                      </td> */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        {proxy.username}
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        {proxy.password}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        {proxy.result?.RESET_SECURE_LINK?.URL && (
                          <button
                            onClick={() => {
                              let url = new URL(
                                proxy.result?.RESET_SECURE_LINK?.URL
                              );
                              if (proxy.serverId?.nickname) {
                                url.hostname = proxy.serverId.nickname;
                              }

                              navigator.clipboard.writeText(url.toString());
                              toast.success(
                                "Rotation link copied to clipboard!",
                                {
                                  style: {
                                    background: "#1e2233",
                                    color: "#fff",
                                  },
                                }
                              );
                            }}
                            className="bg-[#23293a] hover:bg-[#181d28] text-white px-4 py-2 rounded-xl text-sm font-bold transition shadow-sm focus:outline-none focus:ring-2 focus:ring-[#23293a] cursor-pointer flex items-center"
                          >
                            {/* Copy Rotation Link{" "} */}
                            {proxy.result?.RESET_SECURE_LINK?.URL.toString().slice(
                              0,
                              20
                            ) + "..."}
                          </button>
                        )}
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        {proxy.expiry
                          ? new Date(proxy.expiry).toLocaleString("en-US", {
                              dateStyle: "medium",
                              timeStyle: "short",
                            })
                          : "--"}
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap text-sm flex gap-2">
                        <button
                          onClick={() => handleView(proxy)}
                          className="bg-[#23293a] hover:bg-[#181d28] text-white px-4 py-2 rounded-xl text-sm font-bold transition shadow-sm focus:outline-none focus:ring-2 focus:ring-[#23293a] cursor-pointer"
                        >
                          View
                        </button>
                        <button
                          onClick={() => handleEdit(proxy)}
                          className="bg-[#bf3c1f] hover:bg-[#ff7043] text-white px-4 py-2 rounded-xl text-sm font-bold transition shadow-sm focus:outline-none focus:ring-2 focus:ring-[#bf3c1f] cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          className="bg-[#ff7043] hover:bg-[#bf3c1f] font-bold rounded-xl px-4 py-2 transition-all text-white cursor-pointer shadow-sm focus:outline-none focus:ring-2 focus:ring-[#ff7043] text-sm"
                          style={{
                            minWidth: 0,
                            width: "auto",
                            maxWidth: "160px",
                          }}
                          onClick={() =>
                            setBuyModal({ open: true, proxy: proxy })
                          }
                        >
                          Extend
                        </button>
                        <button
                          className="  bg-[#ff7043] hover:bg-[#bf3c1f] font-bold rounded-xl px-4 py-2 transition-all text-white cursor-pointer shadow-sm focus:outline-none focus:ring-2 focus:ring-[#ff7043] text-sm"
                          style={{
                            minWidth: 0,
                            width: "auto",
                            maxWidth: "160px",
                          }}
                          disabled={resetIpLoading}
                          onClick={() => {
                            setResetIpProxy(proxy);
                            handleReset();
                          }}
                        >
                          {resetIpLoading && resetIpProxy._id === proxy._id
                            ? "Rotating..."
                            : "Rotate IP"}
                        </button>
                        <button
                          className="bg-[#ff7043] hover:bg-[#bf3c1f] font-bold rounded-xl px-4 py-2 transition-all text-white cursor-pointer shadow-sm focus:outline-none focus:ring-2 focus:ring-[#ff7043] text-sm"
                          style={{
                            minWidth: 0,
                            width: "auto",
                            maxWidth: "160px",
                          }}
                          onClick={() => {
                            setRotationTimerError(null);
                            setRotationTimerProxy(proxy);
                          }}
                        >
                          Auto Rotate
                        </button>
                        <button
                          className="bg-[#ff7043] hover:bg-[#bf3c1f] font-bold rounded-xl px-4 py-2 transition-all text-white cursor-pointer shadow-sm focus:outline-none focus:ring-2 focus:ring-[#ff7043] text-sm"
                          style={{
                            minWidth: 0,
                            width: "auto",
                            maxWidth: "160px",
                          }}
                          onClick={() => {
                            setUsbResetProxy(proxy);
                            setUsbResetStep(2);
                          }}
                        >
                          Reset
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
        {viewLoading && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-[#181d28] rounded-lg p-6 max-w-md w-full flex flex-col items-center">
              <svg
                className="animate-spin h-8 w-8 text-orange-400 mb-4"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              <span className="text-orange-300 text-lg">
                Loading port details...
              </span>
            </div>
          </div>
        )}
        {viewError && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-[#181d28] rounded-lg p-6 max-w-md w-full flex flex-col items-center">
              <span className="text-red-400 text-lg mb-4">{viewError}</span>
              <button
                onClick={() => setViewError(null)}
                className="bg-gray-700 text-white px-4 py-2 rounded"
              >
                Close
              </button>
            </div>
          </div>
        )}
        {viewDetails && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-[#181d28] rounded-lg p-6 max-w-3xl w-full max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-2xl font-bold bg-gradient-to-r from-[#ff7043] to-[#ff5722] bg-clip-text text-transparent">
                  Port Details
                </h3>
                <button
                  onClick={() => setViewDetails(null)}
                  className="text-gray-400 hover:text-white"
                >
                  Close
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-1 gap-6 mb-6">
                {/* Connection Details */}
                <div className="bg-[#23293a]/50 p-4 rounded-lg">
                  <h4 className="text-gray-300 text-lg font-semibold mb-3">
                    Connection Details
                  </h4>
                  <p>
                    <span className="text-gray-400">HTTP:</span>{" "}
                    {viewDetails?.port?.portHttp}
                  </p>
                  <p>
                    <span className="text-gray-400">SOCKS5:</span>{" "}
                    {viewDetails?.port?.portSocks5}
                  </p>
                  <p>
                    <span className="text-gray-400">Username:</span>{" "}
                    {viewDetails?.port?.username}
                  </p>
                  <p>
                    <span className="text-gray-400">Password:</span>{" "}
                    {viewDetails?.port?.password}
                  </p>
                  <p>
                    <span className="text-gray-400">Rotation Enabled:</span>{" "}
                    {viewDetails?.port?.rotationEnabled ? "Yes" : "No"}
                  </p>
                  <p>
                    <span className="text-gray-400">Expiration:</span>{" "}
                    {viewDetails?.port?.expiry
                      ? new Date(viewDetails?.port.expiry).toLocaleString()
                      : "--"}
                  </p>
                </div>
              </div>
              {/* Bandwidth Usage */}
              <div className="bg-[#23293a]/50 p-4 rounded-lg mb-6">
                <h4 className="text-gray-300 text-lg font-semibold mb-3">
                  Bandwidth Usage
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <div className="font-semibold text-gray-400 mb-1">
                      Daily Usage
                    </div>
                    <div>
                      Today In: {viewDetails.bandwidth?.bandwidth_bytes_day_in}{" "}
                      B
                    </div>
                    <div>
                      Today Out:{" "}
                      {viewDetails.bandwidth?.bandwidth_bytes_day_out} B
                    </div>
                    <div>
                      Yesterday In:{" "}
                      {viewDetails.bandwidth?.bandwidth_bytes_yesterday_in} B
                    </div>
                    <div>
                      Yesterday Out:{" "}
                      {viewDetails.bandwidth?.bandwidth_bytes_yesterday_out} B
                    </div>
                    <div>
                      Total In:{" "}
                      {viewDetails.bandwidth?.bandwidth_bytes_total_in} B
                    </div>
                    <div>
                      Total Out:{" "}
                      {viewDetails.bandwidth?.bandwidth_bytes_total_out} B
                    </div>
                  </div>
                  <div>
                    <div className="font-semibold text-gray-400 mb-1">
                      Monthly Usage
                    </div>
                    <div>
                      Current Month In:{" "}
                      {viewDetails.bandwidth?.bandwidth_bytes_month_in} KB
                    </div>
                    <div>
                      Current Month Out:{" "}
                      {viewDetails.bandwidth?.bandwidth_bytes_month_out} KB
                    </div>
                    <div>
                      Previous Month In:{" "}
                      {viewDetails.bandwidth?.bandwidth_bytes_prev_month_in} KB
                    </div>
                    <div>
                      Previous Month Out:{" "}
                      {viewDetails.bandwidth?.bandwidth_bytes_prev_month_out} KB
                    </div>
                  </div>
                  <div>
                    <div className="font-semibold text-gray-400 mb-1">
                      Lifetime & Quota
                    </div>
                    <div>
                      Lifetime In:{" "}
                      {viewDetails.bandwidth?.bandwidth_bytes_lifetime_in} KB
                    </div>
                    <div>
                      Lifetime Out:{" "}
                      {viewDetails.bandwidth?.bandwidth_bytes_lifetime_out} KB
                    </div>
                    <div>
                      Quota: {viewDetails.bandwidth?.bandwidth_bytes_quota} KB
                    </div>
                  </div>
                </div>
              </div>
              {/* Connection Strings */}
              <div className="bg-[#23293a]/50 p-4 rounded-lg">
                <h4 className="text-gray-300 text-lg font-semibold mb-3">
                  Connection Strings
                </h4>
                <div>
                  <div className="font-semibold text-gray-400">
                    HTTP Connection String
                  </div>
                  <div className="font-mono text-white">
                    {viewDetails.port?.result?.http_creds}
                  </div>
                  <div className="font-semibold text-gray-400">
                    HTTP Connection String (with nickname)
                  </div>
                  <div className="font-mono text-white">
                    {`${viewDetails.port?.serverId?.nickname.split(":")[0]}:${
                      viewDetails.port?.result?.HTTP_PORT
                    }:${viewDetails.port?.result?.LOGIN}:${
                      viewDetails.port?.result?.PASSWORD
                    }`}
                  </div>
                </div>
                <div className="mt-2">
                  <div className="font-semibold text-gray-400">
                    SOCKS5 Connection String
                  </div>
                  <div className="font-mono text-white">
                    {viewDetails.port?.result?.socks5_creds}
                  </div>
                  <div className="font-semibold text-gray-400">
                    SOCKS5 Connection String (with nickname)
                  </div>
                  <div className="font-mono text-white">
                    {`${viewDetails.port?.serverId?.nickname.split(":")[0]}:${
                      viewDetails.port?.result?.SOCKS_PORT
                    }:${viewDetails.port?.result?.LOGIN}:${
                      viewDetails.port?.result?.PASSWORD
                    }`}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
        {editProxy && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-[#181d28] rounded-lg p-6 max-w-md w-full">
              <h3 className="text-xl font-bold mb-4 text-yellow-400">
                Edit Proxy Credentials
              </h3>
              <EditProxyForm
                proxy={editProxy}
                onClose={() => setEditProxy(null)}
                onUpdated={fetchProxies}
              />
            </div>
          </div>
        )}

        {/* {resetIpProxy && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-[#181d28] rounded-lg p-6 max-w-md w-full">
              <h3 className="text-xl font-bold mb-4 text-yellow-400">
                Reset IP
              </h3>
              <p className="text-gray-300 mb-4">
                Are you sure you want to trigger a reset? This action can only
                be performed once every (10 Minutes and will result in temporary
                downtime.(appx. 5 minutes)
              </p>
              <ResetIpForm
                proxy={resetIpProxy}
                onClose={() => setResetIpProxy(null)}
                onReset={fetchProxies}
              />
            </div>
          </div>
        )} */}

        {buyModal.open && buyModal.proxy && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
            <div className="bg-[#181d28] rounded-xl p-8 max-w-md w-full border border-[#23293a] shadow-2xl">
              {!showConfirmation ? (
                <>
                  <h3 className="text-xl font-bold mb-4 text-yellow-400">
                    Extend Subscription
                  </h3>
                  <div className="flex flex-col gap-5 mb-6">
                    <div>
                      <p className="text-gray-300 mb-2">
                        Select Duration Type:
                      </p>
                      <div className="flex flex-col gap-3">
                        <label className="flex items-center gap-3 cursor-pointer">
                          <input
                            type="radio"
                            name="duration"
                            value="daily"
                            checked={selectedDuration === "daily"}
                            onChange={() => setSelectedDuration("daily")}
                            className="accent-yellow-500"
                          />
                          <span className="font-semibold">Day(s)</span>
                          <span className="ml-auto text-gray-400">
                            ${buyModal.proxy.productId?.pricing?.daily || "--"}
                            /day
                          </span>
                        </label>
                        <label className="flex items-center gap-3 cursor-pointer">
                          <input
                            type="radio"
                            name="duration"
                            value="weekly"
                            checked={selectedDuration === "weekly"}
                            onChange={() => setSelectedDuration("weekly")}
                            className="accent-yellow-500"
                          />
                          <span className="font-semibold">Week(s)</span>
                          <span className="ml-auto text-gray-400">
                            ${buyModal.proxy.productId?.pricing?.weekly || "--"}
                            /week
                          </span>
                        </label>
                        <label className="flex items-center gap-3 cursor-pointer">
                          <input
                            type="radio"
                            name="duration"
                            value="monthly"
                            checked={selectedDuration === "monthly"}
                            onChange={() => setSelectedDuration("monthly")}
                            className="accent-yellow-500"
                          />
                          <span className="font-semibold">Month(s)</span>
                          <span className="ml-auto text-gray-400">
                            $
                            {buyModal.proxy.productId?.pricing?.monthly || "--"}
                            /month
                          </span>
                        </label>
                      </div>
                    </div>

                    {selectedDuration && (
                      <div>
                        <p className="text-gray-300 mb-2">Quantity:</p>
                        <div className="flex items-center">
                          <button
                            onClick={() =>
                              extensionQuantity > 1 &&
                              setExtensionQuantity(extensionQuantity - 1)
                            }
                            className="bg-gray-700 hover:bg-gray-600 text-white px-3 py-1 rounded-l-md"
                            type="button"
                          >
                            -
                          </button>
                          <input
                            type="number"
                            min="1"
                            value={extensionQuantity}
                            onChange={(e) =>
                              setExtensionQuantity(
                                Math.max(1, parseInt(e.target.value) || 1)
                              )
                            }
                            className="bg-[#23293a] border-none text-center w-16 py-1 text-white"
                          />
                          <button
                            onClick={() =>
                              setExtensionQuantity(extensionQuantity + 1)
                            }
                            className="bg-gray-700 hover:bg-gray-600 text-white px-3 py-1 rounded-r-md"
                            type="button"
                          >
                            +
                          </button>
                          <div className="ml-4 text-gray-300">
                            {selectedDuration === "daily" &&
                              `${extensionQuantity} day${
                                extensionQuantity > 1 ? "s" : ""
                              }`}
                            {selectedDuration === "weekly" &&
                              `${extensionQuantity} week${
                                extensionQuantity > 1 ? "s" : ""
                              } (${extensionQuantity * 7} days)`}
                            {selectedDuration === "monthly" &&
                              `${extensionQuantity} month${
                                extensionQuantity > 1 ? "s" : ""
                              } (${extensionQuantity * 30} days)`}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="flex gap-4 justify-end">
                    <button
                      onClick={() => setBuyModal({ open: false, proxy: null })}
                      className="bg-gray-700 text-white px-4 py-2 rounded"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleProceedToBuy}
                      className="bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded font-bold"
                      disabled={!selectedDuration}
                    >
                      Proceed
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <h3 className="text-xl font-bold mb-4 text-yellow-400">
                    Confirm Extension
                  </h3>
                  <div className="bg-[#23293a]/50 rounded-lg p-4 mb-6">
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-300">Proxy:</span>
                      <span className="font-semibold text-white">
                        {buyModal.proxy.name}
                      </span>
                    </div>
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-300">Current Expiry:</span>
                      <span className="font-semibold text-white">
                        {buyModal.proxy.expiry
                          ? new Date(buyModal.proxy.expiry).toLocaleDateString()
                          : "N/A"}
                      </span>
                    </div>
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-300">Extension:</span>
                      <span className="font-semibold text-white">
                        {selectedDuration === "daily" &&
                          `${extensionQuantity} day${
                            extensionQuantity > 1 ? "s" : ""
                          }`}
                        {selectedDuration === "weekly" &&
                          `${extensionQuantity} week${
                            extensionQuantity > 1 ? "s" : ""
                          } (${extensionQuantity * 7} days)`}
                        {selectedDuration === "monthly" &&
                          `${extensionQuantity} month${
                            extensionQuantity > 1 ? "s" : ""
                          } (${extensionQuantity * 30} days)`}
                      </span>
                    </div>
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-300">New Expiry:</span>
                      <span className="font-semibold text-green-400">
                        {calculateNewExpiryDate()?.toLocaleDateString() ||
                          "N/A"}
                      </span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-gray-700 mt-2">
                      <span className="text-gray-300">Total Price:</span>
                      <span className="font-bold text-yellow-400">
                        ${calculateTotalPrice()}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-4 justify-end">
                    <button
                      onClick={() => setShowConfirmation(false)}
                      className="bg-gray-700 text-white px-4 py-2 rounded"
                    >
                      Back
                    </button>
                    <button
                      onClick={handleConfirmBuy}
                      className="bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded font-bold"
                      disabled={purchaseLoading}
                    >
                      {purchaseLoading ? (
                        <FiLoader className="animate-spin inline-block mr-2" />
                      ) : null}
                      Confirm Purchase
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* USB Reset Double Confirmation Modal */}
        {usbResetProxy && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-[#181d28] rounded-lg p-6 max-w-md w-full flex flex-col items-center">
              {usbResetStep === 1 ? (
                <>
                  <h3 className="text-xl font-bold mb-4 text-blue-400">
                    USB Reset Confirmation
                  </h3>
                  <p className="text-gray-300 mb-4">
                    Are you sure you want to trigger a <b>USB reset</b> for this
                    proxy? This action is advanced and may disrupt connectivity.
                  </p>
                  <div className="flex gap-4 mt-2">
                    <button
                      onClick={closeUsbReset}
                      className="bg-gray-700 text-white px-4 py-2 rounded"
                      disabled={usbResetLoading}
                    >
                      Cancel
                    </button>
                    <button
                      onClick={confirmUsbReset}
                      className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                      disabled={usbResetLoading}
                    >
                      Continue
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <h3 className="text-xl font-bold mb-4 text-blue-400">
                    Final Confirmation
                  </h3>
                  <p className="text-gray-300 mb-4">
                    <b>
                      Are you sure you want to trigger a reset? This action can
                      only be performed once every (10 Minutes and will result
                      in temporary downtime.(appx. 5 minutes)
                    </b>
                  </p>
                  {usbResetError && (
                    <div className="text-red-400 mb-2">{usbResetError}</div>
                  )}
                  <div className="flex gap-4 mt-2">
                    <button
                      onClick={closeUsbReset}
                      className="bg-gray-700 text-white px-4 py-2 rounded"
                      disabled={usbResetLoading}
                    >
                      Cancel
                    </button>
                    <button
                      onClick={confirmUsbReset}
                      className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
                      disabled={usbResetLoading}
                    >
                      {usbResetLoading ? "Resetting..." : "Yes, USB Reset"}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
        {rotationTimerProxy && (
          <RotationTimerModal
            proxy={rotationTimerProxy}
            loading={false}
            error={rotationTimerError}
            onClose={() => {
              setRotationTimerProxy(null);
              setRotationTimerError(null);
            }}
            onConfirm={confirmRotationTime}
          />
        )}
      </main>
      <a
        href="https://t.me/your_channel"
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-5 right-5 z-50 p-2 rounded-full bg-[#0088cc] hover:bg-[#0077b5] transition-all duration-300 shadow-lg hover:shadow-xl"
        aria-label="Join us on Telegram"
      >
        <svg
          className="w-5 h-5 text-white"
          fill="currentColor"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.894 8.221l-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.446 1.394c-.14.18-.357.223-.535.223l.19-2.694 4.904-4.43c.213-.19-.047-.295-.327-.105L9.32 13.617l-2.53-.786c-.55-.172-.56-.557.127-.824l9.873-3.801c.456-.204.856.11.104.015z" />
        </svg>
      </a>
    </div>
  );
}

function EditProxyForm({ proxy, onClose, onUpdated, IMEI }) {
  const [username, setUsername] = useState(proxy.username || "");
  const [password, setPassword] = useState(proxy.password || "");
  const [whitelist, setWhitelist] = useState(
    Array.isArray(proxy.ipWhitelist) ? proxy.ipWhitelist : []
  );
  const [newIp, setNewIp] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [OS, setOS] = useState(proxy.OS || "");

  const handleAddIp = () => {
    if (newIp && !whitelist.includes(newIp)) {
      setWhitelist([...whitelist, newIp]);
      setNewIp("");
    }
  };
  const handleRemoveIp = (ip) => {
    setWhitelist(whitelist.filter((item) => item !== ip));
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    console.log(proxy);

    try {
      // TODO: Call API to save changes
      const data = {
        portID: proxy.portID,
        IMEI: proxy.modemId.imei,
        portName: proxy.portName,
        proxy_login: username,
        http_port: proxy.portHttp,
        socks_port: proxy.portSocks5,
        proxy_password: password,
        white_list: whitelist,
        OS: OS,
      };

      const res = await updateProxy(data);
      if (onUpdated) onUpdated();
      if (res.data) {
        toast.success(res.message || "Proxy updated successfully!", {
          style: {
            background: "#1e2233",
            color: "#fff",
          },
        });
      }

      if (res.error) {
        toast.error(res.error || "Failed to update port");
        return;
      }

      onClose();
    } catch (e) {
      setError(e.message);
      toast.error(e.message, {
        style: {
          background: "#1e2233",
          color: "#fff",
        },
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-gray-400 mb-1">Username</label>
        <input
          className="w-full px-3 py-2 rounded bg-[#23293a] border border-[#353a4d] text-white focus:outline-none"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
      </div>
      <div>
        <label className="block text-gray-400 mb-1">Password</label>
        <input
          className="w-full px-3 py-2 rounded bg-[#23293a] border border-[#353a4d] text-white focus:outline-none"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          type="password"
        />
      </div>
      <div>
        <label className="block text-gray-400 mb-1">Whitelist IPs</label>
        <div className="flex gap-2 mb-2">
          <input
            className="flex-1 px-3 py-2 rounded bg-[#23293a] border border-[#353a4d] text-white focus:outline-none"
            value={newIp}
            onChange={(e) => setNewIp(e.target.value)}
            placeholder="Add IP"
          />
          <button
            type="button"
            onClick={handleAddIp}
            className="bg-blue-600 text-white px-3 py-2 rounded hover:bg-blue-700"
          >
            Add
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {whitelist.map((ip) => (
            <span
              key={ip}
              className="bg-gray-700 text-white px-2 py-1 rounded flex items-center gap-1"
            >
              {ip}
              <button
                type="button"
                onClick={() => handleRemoveIp(ip)}
                className="text-red-400 hover:text-red-300 ml-1"
              >
                &times;
              </button>
            </span>
          ))}
        </div>
        <div className="relative">
          <label className="block text-gray-400 mb-2 font-medium">
            OS Spoofing
          </label>
          <select
            name="OS"
            defaultValue={OS || ""}
            className="w-full bg-[#23293a] border border-gray-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-[#ff7043] focus:border-transparent transition-all"
            onChange={(e) => setOS(e.target.value)}
          >
            <option value="">No spoofing</option>
            <option value="android:1">Android, p0f compliant but slow</option>
            <option value="android:3">Real Android, almost like Linux</option>
            <option value="macosx:3">MacOSX:3</option>
            <option value="macosx:4">
              Real MacOSX 12.6 / iPhone 13 Pro Max
            </option>
            <option value="ios:1">iOS:1, p0f compliant</option>
            <option value="ios:2">iOS:2, real iPhone</option>
            <option value="windows:1">Real Windows 10</option>
          </select>
        </div>
      </div>
      {error && <div className="text-red-400 text-sm">{error}</div>}
      <div className="flex gap-4 mt-4">
        <button
          type="button"
          onClick={onClose}
          className="bg-gray-700 text-white px-4 py-2 rounded"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="bg-yellow-600 text-white px-4 py-2 rounded hover:bg-yellow-700"
        >
          {saving ? "Saving..." : "Save"}
        </button>
      </div>
    </form>
  );
}

// function ResetIpForm({ proxy, onClose, onReset }) {
//   const [loading, setLoading] = useState(false);
//   const [success, setSuccess] = useState(null);
//   const [error, setError] = useState(null);

//   const handleReset = async () => {
//     setLoading(true);
//     setError(null);
//     setSuccess(null);
//     try {
//       const imei = proxy.modemId?.imei || proxy.IMEI || proxy.imei;
//       const res = await resetProxy(imei);
//       console.log("res", res);
//       if (res.success) {
//         setSuccess("IP reset successfully!");
//         onClose();
//         if (onReset) onReset();
//       } else {
//         setError(res.error || res.message || "Failed to reset IP");
//       }
//     } catch (e) {
//       setError(e.message);
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div>
//       {success ? (
//         <div className="text-green-400 mb-4">{success}</div>
//       ) : error ? (
//         <div className="text-red-400 mb-4">{error}</div>
//       ) : null}
//       <div className="flex gap-4 mt-2">
//         <button
//           onClick={onClose}
//           className="bg-gray-700 text-white px-4 py-2 rounded"
//           disabled={loading}
//         >
//           Cancel
//         </button>
//         <button
//           onClick={handleReset}
//           className="bg-yellow-700 text-white px-4 py-2 rounded hover:bg-yellow-800"
//           disabled={loading}
//         >
//           {loading ? "Resetting..." : "Reset IP"}
//         </button>
//       </div>
//     </div>
//   );
// }
