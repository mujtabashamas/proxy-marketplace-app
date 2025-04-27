"use client";
import React, { useEffect, useState } from "react";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminTransferTable from "@/components/admin/AdminTransferTable";
import { getAdminTransfers } from "@/lib/api-clients/admin";

export default function AdminTransferPage() {
  const [transfers, setTransfers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchTransfers();
    // eslint-disable-next-line
  }, []);

  async function fetchTransfers(query = "") {
    setLoading(true);
    setError(null);
    try {
      const params = {};
      if (query) params.userId = query; // You can add more search logic here
      const data = await getAdminTransfers(params);
      // The new API returns { transfers, analytics }
      setTransfers(data?.data?.transfers || []);
    } catch (e) {
      setError("Failed to load transfers");
    } finally {
      setLoading(false);
    }
  }

  const handleSearch = (e) => {
    e.preventDefault();
    fetchTransfers(search.trim());
  };

  return (
    <div className="flex h-screen w-screen bg-gradient-to-br from-[#181d28] to-[#23293a] text-white overflow-hidden">
      <AdminSidebar />
      <main className="flex-1 flex flex-col min-h-screen px-12 py-10 overflow-y-auto">
        <header className="flex items-center justify-between mb-10">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight mb-1">Transfers</h2>
            <p className="text-gray-400 text-base">Admin view of all user transfers</p>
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
        <section className="flex-1 bg-[#181d28]/70 rounded-2xl shadow-xl p-8 border border-[#23293a] min-h-[300px] flex flex-col">
          {error && <span className="text-red-400 text-lg mb-4">{error}</span>}
          {loading ? (
            <span className="text-gray-400 text-lg">Loading transfers...</span>
          ) : (
            <AdminTransferTable transfers={transfers} />
          )}
        </section>
      </main>
    </div>
  );
}