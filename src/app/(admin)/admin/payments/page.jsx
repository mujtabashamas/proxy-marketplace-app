"use client";
import React, { useEffect, useState } from "react";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminPaymentTable from "@/components/admin/AdminPaymentTable";
import { getAdminPayments } from "@/lib/api-clients/admin";

export default function AdminPaymentPage() {
  const [payments, setPayments] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    fetchPayments();
    // eslint-disable-next-line
  }, []);

  async function fetchPayments(query = "") {
    setLoading(true);
    setError(null);
    try {
      let queryString;
      if (query) {
        queryString = `?userId=${query}`;
      } else {
        queryString = "";
      }

      const data = await getAdminPayments(queryString);
      setPayments(data?.data?.payments || []);
      setAnalytics(data?.data?.analytics || null);
    } catch (e) {
      setError("Failed to load payments");
    } finally {
      setLoading(false);
    }
  }

  const handleSearch = (e) => {
    e.preventDefault();
    fetchPayments(search.trim());
  };

  return (
    <div className="flex h-screen w-screen bg-gradient-to-br from-[#181d28] to-[#23293a] text-white overflow-hidden">
      <AdminSidebar />
      <main className="flex-1 flex flex-col min-h-screen px-12 py-10 overflow-y-auto">
        <header className="flex items-center justify-between mb-10">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight mb-1">
              Payments
            </h2>
            <p className="text-gray-400 text-base">
              Admin view of all user payments
            </p>
          </div>
          <form className="flex gap-3" onSubmit={handleSearch}>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by User ID..."
              className="bg-[#23293a] border-none rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#ff7043]"
            />
            <button
              type="submit"
              className="bg-[#ff7043] text-white px-4 py-2 rounded-lg font-semibold hover:bg-[#ff5722] transition"
            >
              Search
            </button>
          </form>
        </header>
        {/* Analytics summary */}
        {analytics && (
          <section className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div className="bg-[#1e2233] rounded-2xl p-6 shadow-lg flex flex-col gap-2 border border-[#23293a]">
              <span className="text-[#ff7043] font-bold text-lg">
                Total Payments
              </span>
              <span className="text-2xl font-bold">
                {analytics.totalPayments ?? "--"}
              </span>
            </div>
            <div className="bg-[#1e2233] rounded-2xl p-6 shadow-lg flex flex-col gap-2 border border-[#23293a]">
              <span className="text-[#ff7043] font-bold text-lg">Pending</span>
              <span className="text-2xl font-bold">
                {analytics.pendingPayments ?? "--"}
              </span>
            </div>
            <div className="bg-[#1e2233] rounded-2xl p-6 shadow-lg flex flex-col gap-2 border border-[#23293a]">
              <span className="text-[#ff7043] font-bold text-lg">Finished</span>
              <span className="text-2xl font-bold">
                {analytics.finishedPayments ?? "--"}
              </span>
            </div>
            <div className="bg-[#1e2233] rounded-2xl p-6 shadow-lg flex flex-col gap-2 border border-[#23293a]">
              <span className="text-[#ff7043] font-bold text-lg">Revenue</span>
              <span className="text-2xl font-bold">
                {analytics?.totalRevenue
                  ? Number(analytics.totalRevenue).toFixed(2)
                  : "--"}
              </span>
            </div>
          </section>
        )}
        <section className="flex-1 bg-[#181d28]/70 rounded-2xl shadow-xl p-4 border border-[#23293a] min-h-[300px] flex flex-col">
          {error && <span className="text-red-400 text-lg mb-4">{error}</span>}
          {loading ? (
            <span className="text-gray-400 text-lg">Loading payments...</span>
          ) : (
            <AdminPaymentTable payments={payments} />
          )}
        </section>
      </main>
    </div>
  );
}
