"use client";
import React, { useEffect, useState } from "react";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminServerTable from "@/components/admin/AdminServerTable";
import AdminServerForm from "@/components/admin/AdminServerForm";
import ServerDetailsModal from "@/components/admin/ServerDetailsModal";
import Modal from "@/components/common/Modal";
import SyncStats from "@/components/admin/SyncStats";
import {
  getAdminServers,
  createAdminServer,
  updateAdminServer,
  deleteAdminServer,
} from "@/lib/api-clients/admin";

export default function AdminUserPage() {
  const [servers, setServers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editServer, setEditServer] = useState(null);
  const [search, setSearch] = useState("");
  const [syncData, setSyncData] = useState(null);
  const [summary, setSummary] = useState({});
  const [buttonLoading, setButtonLoading] = useState(false);
  const [viewDetails, setViewDetails] = useState(null);

  // Auto-refresh every 5s unless modal open
  useEffect(() => {
    let interval;
    if (!showForm) {
      fetchServers(search, true);
      interval = setInterval(() => fetchServers(search, false), 5000);
    }
    return () => interval && clearInterval(interval);
  }, [showForm]);

  async function fetchServers(search, loading = false) {
    if (loading) setLoading(true);
    setError(null);
    try {
      const params = {};
      if (search) params.q = search;
      const data = await getAdminServers(params);
      setServers(data?.data || []);
      setSummary(data?.summary || {});
    } catch (e) {
      setError("Failed to load servers");
    } finally {
      if (loading) setLoading(false);
    }
  }

  const handleAdd = () => {
    setEditServer(null);
    setShowForm(true);
  };

  const handleEdit = (server) => {
    setEditServer({
      _id: server._id,
      name: server.name,
      username: server.username,
      password: server.password,
    });
    setShowForm(true);
  };

  const handleViewDetails = (server) => {
    setViewDetails(server);
  };

  const handleDelete = async (server) => {
    if (!window.confirm("Are you sure you want to delete this server?")) return;
    setLoading(true);
    try {
      await deleteAdminServer(server._id);
      fetchServers(search, true);
    } catch (e) {
      setError("Failed to delete server");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchServers(search.trim(), true);
  };

  const handleSave = async (form) => {
    setButtonLoading(true);
    setLoading(true);
    try {
      if (editServer) {
        await updateAdminServer({ id: editServer._id, ...form });
      } else {
        await createAdminServer(form);
      }
      setShowForm(false);
      fetchServers(search, true);
    } catch (e) {
      setError("Failed to save server");
    } finally {
      setButtonLoading(false);
      setLoading(false);
    }
  };

  // Status color utility
  const statusColor = (status) => {
    switch ((status || "").toLowerCase()) {
      case "pending":
        return "text-orange-400";
      case "processing":
        return "text-yellow-400";
      case "completed":
        return "text-green-400";
      case "failed":
        return "text-red-400";
      default:
        return "text-gray-400";
    }
  };

  // Analytics Card
  const AnalyticsCard = () => (
    <div className="flex gap-6 mb-6">
      <div className="bg-[#23293a] rounded-xl p-4 flex flex-col items-center min-w-[140px]">
        <span className="text-lg text-gray-400">Total Servers</span>
        <span className="text-2xl font-bold text-white">
          {summary.totalServers ?? 0}
        </span>
      </div>
      <div className="bg-[#23293a] rounded-xl p-4 flex flex-col items-center min-w-[140px]">
        <span className="text-lg text-gray-400">Total Modems</span>
        <span className="text-2xl font-bold text-white">
          {summary.totalModems ?? 0}
        </span>
      </div>
      <div className="bg-[#23293a] rounded-xl p-4 flex flex-col items-center min-w-[140px]">
        <span className="text-lg text-gray-400">Total Ports</span>
        <span className="text-2xl font-bold text-white">
          {summary.totalDigitalProducts ?? 0}
        </span>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen w-screen bg-gradient-to-br from-[#181d28] to-[#23293a] text-white overflow-hidden">
      <AdminSidebar />
      <main className="flex-1 flex flex-col min-h-screen px-12 py-10 overflow-y-auto">
        <header className="flex items-center justify-between mb-10">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight mb-1">
              Servers
            </h2>
            <p className="text-gray-400 text-base">
              Admin view and management of servers
            </p>
          </div>
          <form className="flex gap-3" onSubmit={handleSearch}>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or email..."
              className="bg-[#23293a] border-none rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#ff7043]"
            />
            <button
              type="submit"
              className="bg-[#ff7043] text-white px-4 py-2 rounded-lg font-semibold hover:bg-[#ff5722] transition"
            >
              Search
            </button>
            <button
              type="button"
              onClick={handleAdd}
              className="bg-green-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-700 transition ml-4"
            >
              Add Server
            </button>
          </form>
        </header>

        <section className="flex-1 bg-[#181d28]/70 rounded-2xl shadow-xl p-8 border border-[#23293a] min-h-[300px] flex flex-col">
          {error && <span className="text-red-400 text-lg mb-4">{error}</span>}
          {loading ? (
            <span className="text-gray-400 text-lg">Loading servers...</span>
          ) : (
            <>
              <SyncStats stats={summary} />
              <AdminServerTable
                servers={servers}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onViewDetails={handleViewDetails}
                statusColor={statusColor}
              />
            </>
          )}
        </section>
        <Modal open={showForm} onClose={() => setShowForm(false)}>
          <AdminServerForm
            initial={editServer}
            onSave={handleSave}
            onCancel={() => setShowForm(false)}
            onlyFields={["name", "username", "password"]}
            loading={buttonLoading}
          />
        </Modal>
        <ServerDetailsModal
          server={viewDetails}
          open={!!viewDetails}
          onClose={() => setViewDetails(null)}
        />
      </main>
    </div>
  );
}
