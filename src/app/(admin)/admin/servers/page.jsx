"use client";
import React, { useEffect, useState } from "react";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminServerTable from "@/components/admin/AdminServerTable";
import AdminServerForm from "@/components/admin/AdminServerForm";
import ServerDetailsModal from "@/components/admin/ServerDetailsModal";
import Modal from "@/components/common/Modal";
import SyncStats from "@/components/admin/SyncStats";
import { FiRefreshCw } from "react-icons/fi";
import {
  getAdminServers,
  createAdminServer,
  updateAdminServer,
  deleteAdminServer,
  getAdminServerSync,
} from "@/lib/api-clients/admin";

export default function AdminUserPage() {
  const [servers, setServers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editServer, setEditServer] = useState(null);
  const [search, setSearch] = useState("");
  const [syncData, setSyncData] = useState(false);
  const [summary, setSummary] = useState({});
  const [buttonLoading, setButtonLoading] = useState(false);
  const [viewDetails, setViewDetails] = useState(null);
  const [deleteConfirmation, setDeleteConfirmation] = useState(null);
  const [adminPassword, setAdminPassword] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [syncLoading, setSyncLoading] = useState(false);
  const [syncSuccess, setSyncSuccess] = useState(false);

  // Auto-refresh every 5s unless modal open
  useEffect(() => {
    let interval;
    if (!showForm && !deleteConfirmation) {
      fetchServers(search, true);
      interval = setInterval(() => fetchServers(search, false), 5000);
    }
    return () => interval && clearInterval(interval);
  }, [showForm, deleteConfirmation]);

  // Reset sync success message after 3 seconds
  useEffect(() => {
    let timeout;
    if (syncSuccess) {
      timeout = setTimeout(() => {
        setSyncSuccess(false);
      }, 3000);
    }
    return () => clearTimeout(timeout);
  }, [syncSuccess]);

  async function fetchServers(search, loading = false) {
    if (loading) setLoading(true);
    setError(null);
    try {
      const params = `?query=${window.location.search.split("=")[1]}`;
      let data;
      if (window.location.search.split("=")[1] !== undefined) {
        data = await getAdminServers(params);
      } else {
        data = await getAdminServers();
      }
      setServers(data?.data || []);
      setSummary(data?.summary || {});
      setSyncData(data?.syncAll || false);
    } catch (e) {
      setError("Failed to load servers");
    } finally {
      if (loading) setLoading(false);
    }
  }

  const handleSyncAll = async () => {
    setSyncLoading(true);
    setSyncSuccess(false);
    try {
      const response = await getAdminServerSync();
      if (response && !response.error) {
        setSyncSuccess(true);
        fetchServers(search, true); // Refresh servers after sync
        setSyncData(response.data);
        console.log("this is syncData :", response.data);
      } else {
        setError("Sync failed: " + (response.message || "Unknown error"));
      }
    } catch (e) {
      setError("Failed to sync servers");
    } finally {
      setSyncLoading(false);
    }
  };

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

  const handleDelete = (server) => {
    setDeleteConfirmation(server);
    setAdminPassword("");
    setDeleteError("");
  };

  const confirmDelete = async (server) => {
    if (!adminPassword.trim()) {
      setDeleteError("Password is required");
      console.log(server);
      return;
    }

    if (server.password !== adminPassword) {
      setDeleteError("Incorrect password");
      return;
    }

    setButtonLoading(true);
    try {
      await deleteAdminServer(deleteConfirmation._id);
      setDeleteConfirmation(null);
      fetchServers(search, true);
    } catch (e) {
      setDeleteError(
        "Failed to delete server. Please check your password and try again."
      );
    } finally {
      setButtonLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim() === "") {
      fetchServers("", true);
      window.location.href = `/admin/servers`;
    } else {
      window.location.href = `/admin/servers?query=${search.trim()}`;
    }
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
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleSyncAll}
              disabled={syncData || syncLoading}
              className={`flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold transition ${
                syncData || syncLoading ? "opacity-70" : "hover:bg-blue-700"
              }`}
            >
              <FiRefreshCw
                className={`text-lg ${syncLoading ? "animate-spin" : ""}`}
              />
              {syncLoading ? "Syncing..." : "Sync Now"}
            </button>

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
          </div>
        </header>

        <section className="flex-1 bg-[#181d28]/70 rounded-2xl shadow-xl p-8 border border-[#23293a] min-h-[300px] flex flex-col">
          {error && <span className="text-red-400 text-lg mb-4">{error}</span>}
          {syncSuccess && (
            <div className="bg-green-900/30 border border-green-700 text-green-100 p-4 rounded-lg mb-4">
              ✅ Successfully synced all servers, modems, and ports!
            </div>
          )}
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

        <Modal
          open={!!deleteConfirmation}
          onClose={() => setDeleteConfirmation(null)}
        >
          <div className="p-2">
            <h3 className="text-xl font-bold text-red-400 mb-4">
              ⚠️ Confirm Server Deletion
            </h3>

            <div className="bg-red-900/30 border border-red-700 text-red-100 p-4 rounded-lg mb-6">
              <p className="font-medium">
                Warning: This action cannot be undone!
              </p>
              <p className="mt-2">
                Deleting server{" "}
                <span className="font-bold">{deleteConfirmation?.name}</span>{" "}
                will remove:
              </p>
              <ul className="list-disc ml-6 mt-2 space-y-1">
                <li>The server configuration</li>
                <li>All modems connected to this server</li>
                <li>All customer ports under this server</li>
              </ul>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                confirmDelete(deleteConfirmation);
              }}
            >
              <div className="mb-4">
                <label className="block text-gray-400 mb-1">
                  Enter your server password to confirm:
                </label>
                <input
                  type="password"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  className="w-full bg-[#23293a] border border-gray-700 rounded-lg px-4 py-2 text-white"
                  placeholder="Your Server Password"
                  autoFocus
                />
                {deleteError && (
                  <p className="text-red-400 text-sm mt-1">{deleteError}</p>
                )}
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setDeleteConfirmation(null)}
                  className="bg-gray-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-gray-700 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-red-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-red-700 transition"
                  disabled={buttonLoading}
                >
                  {buttonLoading ? "Deleting..." : "Delete Server"}
                </button>
              </div>
            </form>
          </div>
        </Modal>
      </main>
    </div>
  );
}
