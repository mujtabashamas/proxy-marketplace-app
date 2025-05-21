"use client";
import React, { useEffect, useState } from "react";
import Sidebar from "@/components/dashboard/sidebar";
import { getProxies, getProxyInfo } from "@/lib/api-clients/proxies";
import { getBalance } from "@/lib/api-clients/auth";
import { getDeposits } from "@/lib/api-clients/billing";

export default function AnalyticsPage() {
  const [proxies, setProxies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [proxyCount, setProxyCount] = useState(0);
  const [activeCount, setActiveCount] = useState(0);
  const [usage, setUsage] = useState({ in: 0, out: 0, total: 0 });
  const [usageLoading, setUsageLoading] = useState(false);
  const [balance, setBalance] = useState(null);
  const [billingLoading, setBillingLoading] = useState(true);
  const [deposits, setDeposits] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    getProxies()
      .then((res) => {
        if (res.error) throw new Error(res.message);
        setProxies(res.data.UserProducts || []);
        setProxyCount(res.data.UserProducts?.length || 0);
        setActiveCount(
          (res.data.UserProducts || []).filter(
            (p) => p.status === "active" || p.isListed
          ).length
        );
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  // Fetch usage after proxies are loaded
  useEffect(() => {
    if (!loading && proxies.length > 0) {
      setUsageLoading(true);
      Promise.all(
        proxies.map((proxy) =>
          proxy.portID ? getProxyInfo(proxy.portID) : Promise.resolve(null)
        )
      )
        .then((results) => {
          let inSum = 0;
          let outSum = 0;
          results.forEach((res) => {
            if (res && res.data && res.data.bandwidth) {
              const inVal = res.data.bandwidth.bandwidth_bytes_month_in;
              const outVal = res.data.bandwidth.bandwidth_bytes_month_out;
              inSum += Number(inVal.split(" ")[0]);
              outSum += Number(outVal.split(" ")[0]);
            }
          });
          setUsage({ in: inSum, out: outSum, total: inSum + outSum });
        })
        .catch(() => setUsage({ in: 0, out: 0, total: 0 }))
        .finally(() => setUsageLoading(false));
    } else if (!loading && proxies.length === 0) {
      setUsage({ in: 0, out: 0, total: 0 });
    }
  }, [loading, proxies]);

  useEffect(() => {
    setBillingLoading(true);
    getBalance()
      .then((res) => setBalance(res.data.balance))
      .catch(() => setBalance(null));
    getDeposits()
      .then((res) => setDeposits(res.data.deposits || []))
      .catch(() => setDeposits([]))
      .finally(() => setBillingLoading(false));
  }, []);

  const lastPayment = deposits.find((d) => d.status === "finished");

  return (
    <div className="flex h-screen w-screen bg-gradient-to-br from-[#181d28] to-[#23293a] text-white overflow-hidden">
      <Sidebar />
      <main className="flex-1 flex flex-col min-h-screen px-12 py-10 overflow-y-auto">
        <header className="flex items-center justify-between mb-10">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight mb-1">
              Dashboard Analytics
            </h2>
            <p className="text-gray-400 text-base">
              Overview of your proxy usage and billing activity
            </p>
          </div>
          {/* <div className="flex gap-3">
            <input
              type="text"
              placeholder="Search..."
              className="bg-[#23293a] border-none rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#ff7043]"
            />
          </div> */}
        </header>
        <section className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          <div className="bg-[#1e2233] rounded-2xl p-6 shadow-lg flex flex-col gap-2 border border-[#23293a]">
            <span className="text-[#ff7043] font-bold text-lg">Proxies</span>
            <span className="text-3xl font-bold">
              {loading ? (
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
              ) : (
                proxyCount
              )}
            </span>
            <span className="text-gray-400">Active Proxies</span>
          </div>
          <div className="bg-[#1e2233] rounded-2xl p-6 shadow-lg flex flex-col gap-2 border border-[#23293a]">
            <span className="text-[#ff7043] font-bold text-lg">Billing</span>
            <span className="text-3xl font-bold">
              {billingLoading ? (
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
              ) : (
                <>
                  <span>{balance !== null ? balance + " USD" : "--"}</span>

                  <span className="block text-sm text-gray-400 mt-1">
                    Last Payment:{" "}
                    {lastPayment ? `${lastPayment.amount} USD` : "--"}
                  </span>
                </>
              )}
            </span>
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
                  Current Month In: {usage.in} KB
                </span>
                <span className="block text-lg font-semibold text-blue-300">
                  Current Month Out: {usage.out} KB
                </span>
                <span className="block text-lg font-semibold text-gray-400">
                  Total: {usage.total} KB
                </span>
              </>
            )}
            <span className="text-gray-400 mt-1">Monthly Traffic</span>
          </div>
        </section>
        <section className="flex-1 bg-[#181d28]/70 rounded-2xl shadow-xl p-8 border border-[#23293a] min-h-[300px] flex flex-col justify-center items-center">
          {/* Placeholder for charts, tables, or recent activity */}
          <span className="text-gray-400 text-lg">
            Analytics charts and recent activity will appear here.
          </span>
        </section>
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
