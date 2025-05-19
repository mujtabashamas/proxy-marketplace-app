"use client";
import React, { useEffect, useState } from "react";
import AdminSidebar from "@/components/admin/AdminSidebar";
import { getAdminAnalytics } from "@/lib/api-clients/admin";

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchAnalytics() {
      setLoading(true);
      setError(null);
      try {
        const data = await getAdminAnalytics();
        setAnalytics(data?.data || null);
      } catch (e) {
        setError("Failed to load analytics");
      } finally {
        setLoading(false);
      }
    }
    fetchAnalytics();
  }, []);

  return (
    <div className="flex h-screen w-screen bg-gradient-to-br from-[#181d28] to-[#23293a] text-white overflow-hidden">
      <AdminSidebar />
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
        </header>
        <section className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {/* Analytics cards */}
          <div className="bg-[#1e2233] rounded-2xl p-6 shadow-lg flex flex-col gap-2 border border-[#23293a]">
            <span className="text-[#ff7043] font-bold text-lg">Users</span>
            <span className="text-3xl font-bold">
              {loading ? "--" : analytics?.totalUsers ?? "--"}
            </span>
            <span className="text-gray-400">Total Users</span>
          </div>
          <div className="bg-[#1e2233] rounded-2xl p-6 shadow-lg flex flex-col gap-2 border border-[#23293a]">
            <span className="text-[#ff7043] font-bold text-lg">Subscribed</span>
            <span className="text-3xl font-bold">
              {loading ? "--" : analytics?.subscribedUsers ?? "--"}
            </span>
            <span className="text-gray-400">Active Subscriptions</span>
          </div>
          <div className="bg-[#1e2233] rounded-2xl p-6 shadow-lg flex flex-col gap-2 border border-[#23293a]">
            <span className="text-[#ff7043] font-bold text-lg">Revenue</span>
            <span className="text-3xl font-bold">
              {loading
                ? "--"
                : analytics?.totalRevenue
                ? Number(analytics.totalRevenue).toFixed(2)
                : "--"}
            </span>
            <span className="text-gray-400">Total Revenue</span>
          </div>
        </section>
        <section className="flex-1 bg-[#181d28]/70 rounded-2xl shadow-xl p-8 border border-[#23293a] min-h-[300px] flex flex-col justify-center items-center">
          {error && <span className="text-red-400 text-lg">{error}</span>}
          {!error && loading && (
            <span className="text-gray-400 text-lg">Loading analytics...</span>
          )}
          {!error && !loading && (
            <span className="text-gray-400 text-lg">
              Analytics charts and recent activity will appear here.
            </span>
          )}
        </section>
      </main>
    </div>
  );
}
