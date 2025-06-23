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
  updateAdminServerPorts,
} from "@/lib/api-clients/admin";
import { toast } from "sonner";

export default function AdminUserPage() {
  const [servers, setServers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editServer, setEditServer] = useState(null);
  const [search, setSearch] = useState("");
  const [syncData, setSyncData] = useState(true);
  const [summary, setSummary] = useState({});
  const [buttonLoading, setButtonLoading] = useState(false);
  const [viewDetails, setViewDetails] = useState(null);
  const [sortOption, setSortOption] = useState("");
  const [deleteConfirmation, setDeleteConfirmation] = useState(null);
  const [adminPassword, setAdminPassword] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [syncLoading, setSyncLoading] = useState(false);
  const [syncSuccess, setSyncSuccess] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [editBandwidth, setEditBandwidth] = useState(null);
  const [toastError, setToastError] = useState("");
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

  // Sort servers based on the selected sort option
  const sortServers = (servers, option) => {
    if (!option) return [...servers];

    return [...servers].sort((a, b) => {
      switch (option) {
        case "name-asc":
          return a.name.localeCompare(b.name);
        case "name-desc":
          return b.name.localeCompare(a.name);
        case "status-asc":
          // Sort by status: 'completed' first, then 'online', then others
          const statusOrder = {
            completed: 0,
            online: 1,
            syncing: 2,
            waiting: 3,
            pending: 4,
            offline: 5,
            failed: 6,
          };
          const aStatus = (a.status || "").toLowerCase();
          const bStatus = (b.status || "").toLowerCase();
          return (statusOrder[aStatus] ?? 99) - (statusOrder[bStatus] ?? 99);
        case "status-desc":
          // Reverse of status-asc
          const statusOrderDesc = {
            completed: 0,
            online: 1,
            syncing: 2,
            waiting: 3,
            pending: 4,
            offline: 5,
            failed: 6,
          };
          const aStatusDesc = (a.status || "").toLowerCase();
          const bStatusDesc = (b.status || "").toLowerCase();
          return (
            (statusOrderDesc[bStatusDesc] ?? 99) -
            (statusOrderDesc[aStatusDesc] ?? 99)
          );
        default:
          return 0;
      }
    });
  };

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
      const serversData = data?.data || [];
      setServers(serversData);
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
      nickname: server.nickname,
      url: server.url,
      ip: server.ip,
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
      const res = await deleteAdminServer(deleteConfirmation._id);
      setDeleteConfirmation(null);
      fetchServers(search, true);
      if (res.error) {
        toast.error(res.message || "Failed to delete server");
        return;
      }
      toast.success("Server deleted successfully");
    } catch (e) {
      toast.error(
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
        const data = {
          id: editServer._id,
          name: form.name,
          nickname: form.nickname,
          url: form.url,
          ip: form.ip,
          username: form.username,
          password: form.password,
        };
        console.log(data);
        const res = await updateAdminServer(data);
        if (res.error) {
          toast.error(res.message || "Failed to update server");
          setShowForm(false);
          setButtonLoading(false);
          setLoading(false);
          return;
        }
      } else {
        const res = await createAdminServer(form);
        if (res.error) {
          toast.error(res.message || "Failed to add server");
          setShowForm(false);
          setButtonLoading(false);
          setLoading(false);
          return;
        }
      }
      toast.success("Server saved successfully");
      setShowForm(false);
      fetchServers(search, true);
    } catch (e) {
      toast.error("Failed to add server");
      setShowForm(false);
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

  const handleSettings = (server) => {
    setShowSettings(true);
    setEditBandwidth(server);
  };

  const handleSaveBandwidth = async (form) => {
    setLoading(true);
    setShowSettings(false);
    try {
      const data = {
        assignedServers: [editBandwidth._id],
        bandlimin: `${form.bandwidthlimin}`,
        bandlimout: `${form.bandwidthlimout}`,
        bw_quota: form.bw_quota,
        QUOTA_TYPE: form.QUOTA_TYPE,
      };
      const res = await updateAdminServerPorts(data);
      if (res.message) {
        toast.error(res.message || "Failed to update bandwidth");
        return;
      }

      if (res.data) {
        toast.success(res.message || "Bandwidth updated successfully");
      }
      fetchServers(search, true);
    } catch (e) {
      toast.error("Failed to save bandwidth");
    } finally {
      setLoading(false);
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
    <main className="flex-1 flex flex-col min-h-screen px-12 py-10 overflow-y-auto">
      {/* Toast error notification */}
      {toastError && (
        <div className="fixed top-6 right-6 z-50 bg-red-600 text-white px-6 py-3 rounded-lg shadow-2xl animate-fade-in-out pointer-events-none min-w-[220px] flex items-center justify-center">
          {toastError}
        </div>
      )}
      <header className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between mb-10">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight mb-1">
            Servers
          </h2>
          <p className="text-gray-400 text-base">
            Admin view and management of servers
          </p>
        </div>
        <div className="flex flex-col md:flex-row gap-6 md:gap-3 w-full md:w-auto">
          <select
            className="bg-gray-700 text-white px-4 py-2 rounded-lg font-semibold transition"
            value={sortOption}
            onChange={(e) => setSortOption(e.target.value)}
          >
            <option value="">Sort By</option>
            <option value="name-asc">Name (A-Z)</option>
            <option value="name-desc">Name (Z-A)</option>
            <option value="status-asc">Status (Completed First)</option>
            <option value="status-desc">Status (Completed Last)</option>
          </select>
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

          <form
            className="flex flex-col md:flex-row gap-6 md:gap-3 w-full md:w-auto"
            onSubmit={handleSearch}
          >
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or email..."
              className="bg-[#23293a] border-none rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#ff7043]"
            />
            <div className="flex">
              <button
                type="submit"
                className="bg-[#ff7043] text-white px-4 py-2 rounded-lg font-semibold hover:bg-[#ff5722] transition flex-1 md:flex-initial"
              >
                Search
              </button>
              <button
                type="button"
                onClick={handleAdd}
                className="bg-green-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-700 transition ml-4 flex-1 md:flex-initial"
              >
                Add Server
              </button>
            </div>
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
              servers={sortServers(servers, sortOption)}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onViewDetails={handleViewDetails}
              statusColor={statusColor}
              onSettings={handleSettings}
            />
          </>
        )}
      </section>
      <Modal open={showForm} onClose={() => setShowForm(false)}>
        <AdminServerForm
          initial={editServer}
          onSave={handleSave}
          onCancel={() => setShowForm(false)}
          onlyFields={["name", "url", "nickname", "ip", "username", "password"]}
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
              <span className="font-bold">{deleteConfirmation?.name}</span> will
              remove:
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
      {showSettings && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-[#181d28] rounded-lg p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6 border-b border-gray-700 pb-4">
              <h3 className="text-2xl font-bold bg-gradient-to-r from-[#ff7043] to-[#ff5722] bg-clip-text text-transparent">
                Port Settings
              </h3>
              <button
                onClick={() => {
                  setEditBandwidth(null);
                  setShowSettings(false);
                }}
                className="text-gray-400 hover:text-white"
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

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.target);

                const data = {
                  bandwidthlimin: formData.get("bandwidthlimin"),
                  bandwidthlimout: formData.get("bandwidthlimout"),
                  bw_quota: formData.get("bw_quota"),
                  QUOTA_TYPE: formData.get("QUOTA_TYPE"),
                };
                handleSaveBandwidth(data);
              }}
              className="space-y-6"
            >
              <div className="bg-[#23293a]/30 p-5 rounded-xl border border-gray-700">
                <h4 className="text-lg font-semibold mb-4 text-gray-200">
                  Bandwidth Controls
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-gray-400 mb-2 font-medium">
                      Downloads (MB)
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        name="bandwidthlimin"
                        defaultValue={editBandwidth.settings.uploadSpeed}
                        min="0"
                        className="w-full bg-[#23293a] border border-gray-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-[#ff7043] focus:border-transparent transition-all"
                        required
                      />
                      <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                        <span className="text-gray-400">MB</span>
                      </div>
                    </div>
                  </div>
                  <div>
                    <label className="block text-gray-400 mb-2 font-medium">
                      Uploads (MB)
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        name="bandwidthlimout"
                        defaultValue={editBandwidth.settings.downloadSpeed}
                        min="0"
                        className="w-full bg-[#23293a] border border-gray-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-[#ff7043] focus:border-transparent transition-all"
                        required
                      />
                      <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                        <span className="text-gray-400">MB</span>
                      </div>
                    </div>
                  </div>
                  <div>
                    <label className="block text-gray-400 mb-2 font-medium">
                      Quota Type
                    </label>
                    <div className="relative">
                      <select
                        name="QUOTA_TYPE"
                        defaultValue={editBandwidth?.settings.quotaType}
                        className="w-full bg-[#23293a] border border-gray-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-[#ff7043] focus:border-transparent transition-all"
                        required
                      >
                        <option value="">Select Quota Type</option>
                        <option value="daily">Daily</option>
                        <option value="monthly">Monthly</option>
                        <option value="lifetime">Lifetime</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-gray-400 mb-2 font-medium">
                      Quota (MB)
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        name="bw_quota"
                        defaultValue={editBandwidth?.settings.bw_quota}
                        min="0"
                        className="w-full bg-[#23293a] border border-gray-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-[#ff7043] focus:border-transparent transition-all"
                        required
                      />
                      <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                        <span className="text-gray-400">MB</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="mt-2">
                  <p className="text-xs text-gray-400 mt-2">
                    <span className="bg-blue-900/50 text-blue-300 px-2 py-1 rounded-md mr-1">
                      Tip:
                    </span>
                    Set to 0 for unlimited bandwidth
                  </p>
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-700">
                <button
                  type="button"
                  onClick={() => {
                    setEditBandwidth(null);
                    setShowSettings(false);
                  }}
                  className="bg-gray-700 text-white px-5 py-2.5 rounded-lg font-medium hover:bg-gray-600 transition focus:outline-none focus:ring-2 focus:ring-gray-500"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-gradient-to-r from-[#ff7043] to-[#ff5722] text-white px-5 py-2.5 rounded-lg font-medium hover:from-[#ff5722] hover:to-[#f4511e] transition focus:outline-none focus:ring-2 focus:ring-[#ff7043]"
                >
                  Save Settings
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
