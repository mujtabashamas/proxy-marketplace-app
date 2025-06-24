"use client";
import React, { useEffect, useState } from "react";
import AdminSidebar from "@/components/admin/AdminSidebar";
import {
  getAdminServers,
  getAdminPorts,
  createAdminPort,
  updateAdminPortBandwidth,
  updateAdminPort,
  deleteAdminPort,
  resetAdminPortIP,
  assignAdminPort,
  getAdminUsers,
  achieveAdminPort,
  achieveSelectedAdminPort,
  toggleIslisted,
} from "@/lib/api-clients/admin";
import { toast } from "sonner";

export default function AdminPortsPage() {
  const [ports, setPorts] = useState([]);
  const [modems, setModems] = useState([]);
  const [editModem, setEditModem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleteWarning, setDeleteWarning] = useState(null);
  const [search, setSearch] = useState("");
  const [viewDetails, setViewDetails] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editPort, setEditPort] = useState("");
  const [editBandwidth, setEditBandwidth] = useState(false);
  const [showBandwidthForm, setShowBandwidthForm] = useState(false);
  const [resettingIp, setResettingIp] = useState(null);
  const [users, setUsers] = useState([]);
  const [showAssignForm, setShowAssignForm] = useState(false);
  const [assignPort, setAssignPort] = useState(null);
  const [assigningPort, setAssigningPort] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [viewLoadingId, setViewLoadingId] = useState(null);
  const [servers, setServers] = useState([]);
  const [selectedServer, setSelectedServer] = useState("");
  const [isFiltering, setIsFiltering] = useState(false);
  const [achievingPort, setAchievingPort] = useState(false);
  const [selectedPorts, setSelectedPorts] = useState([]);
  const [activeTab, setActiveTab] = useState("active"); // "active" or "archived"
  const [sortOption, setSortOption] = useState("");
  const [selectedDuration, setSelectedDuration] = useState({
    type: "daily",
    value: 1,
  });
  const [toastError, setToastError] = useState("");

  useEffect(() => {
    fetchPorts();
    fetchUsers();
    fetchServers();

    // eslint-disable-next-line
  }, []);

  useEffect(() => {
    fetchPorts();
    // eslint-disable-next-line
  }, [selectedServer]);

  async function fetchPorts() {
    setLoading(true);
    setError(null);
    try {
      // Check if serverId exists in URL or is selected
      const urlParams = new URLSearchParams(window.location.search);
      const serverId = urlParams.get("serverId") || selectedServer;
      const modemId = urlParams.get("modemId");
      const userId = urlParams.get("userId");

      let queryString = "";
      if (serverId) {
        queryString = `?serverId=${serverId}`;
      } else if (modemId) {
        queryString = `?modemId=${modemId}`;
      } else if (search) {
        queryString = `?query=${search}`;
      } else if (userId) {
        queryString = `?userId=${userId}`;
      }

      console.log("Fetching ports with query:", queryString);

      const response = await getAdminPorts(queryString);
      setPorts(response?.data?.ports || []);
      setModems(response?.data?.modems || []);
    } catch (e) {
      setError("Failed to load ports");
      console.error("Error fetching ports:", e);
    } finally {
      setLoading(false);
      setIsFiltering(false);
    }
  }

  // Sort ports based on the selected sort option
  const sortPorts = (ports, option) => {
    if (!option) return [...ports];

    return [...ports].sort((a, b) => {
      switch (option) {
        case "name-asc":
          return (a.portName || "").localeCompare(b.portName || "");
        case "name-desc":
          return (b.portName || "").localeCompare(a.portName || "");
        case "status-asc":
          // Sort by isListed: true first, then false
          if (a.isListed === b.isListed) return 0;
          return a.isListed ? -1 : 1;
        case "status-desc":
          // Sort by isListed: false first, then true
          if (a.isListed === b.isListed) return 0;
          return a.isListed ? 1 : -1;
        case "http_port-asc":
          return a.portHttp - b.portHttp;
        case "http_port-desc":
          return b.portHttp - a.portHttp;
        // case "socks_port-asc":
        //   return a.portSocks5 - b.portSocks5;
        // case "socks_port-desc":
        //   return b.portSocks5 - a.portSocks5;
        default:
          return 0;
      }
    });
  };

  // Filter and sort ports based on the active tab and sort option
  const filteredPorts = sortPorts(
    ports.filter((port) =>
      activeTab === "active" ? !port.isArchived : port.isArchived
    ),
    sortOption
  );

  async function fetchUsers() {
    try {
      // First try to get users from the assignment options endpoint
      const response = await getAdminUsers();
      if (response?.data && response.data.length > 0) {
        setUsers(response.data);
      }
      console.log("Fetched users:", users);
    } catch (e) {
      console.error("Failed to load users:", e);
      setError({ type: "error", message: "Failed to load users" });
    }
  }

  async function fetchServers() {
    try {
      // Check if serverId exists in URL
      const urlParams = new URLSearchParams(window.location.search);
      const serverId = urlParams.get("serverId");
      if (serverId) {
        setSelectedServer(serverId);
      }

      const response = await getAdminServers();
      if (response?.data && response.data.length > 0) {
        setServers(response.data);
      }
    } catch (e) {
      console.error("Failed to load servers:", e);
    }
  }

  const handleSearch = (e) => {
    e.preventDefault();
    fetchPorts();
  };

  const handleEdit = (port) => {
    setEditPort(port);
    setEditModem(
      modems.find((modem) =>
        modem.digitalProducts.find((id) => id === port._id)
      )
    );
    setShowForm(true);
  };

  const handleEditBandwidth = (port) => {
    setEditBandwidth(port);
    setEditModem(
      modems.find((modem) =>
        modem.digitalProducts.find((id) => id === port._id)
      )
    );
    setShowBandwidthForm(true);
  };
  const handleDelete = async (port) => {
    if (port.userId) {
      setDeleteWarning(
        "Cannot delete: This port is assigned to a user. Unassign it first."
      );
      setTimeout(() => setDeleteWarning(null), 2000);
      return;
    }
    if (!window.confirm("Are you sure you want to delete this port?")) return;
    setLoading(true);
    try {
      let res = await deleteAdminPort(port.portID);
      if (res.data) {
        toast.success(res.message || "Port deleted successfully");
      }
      fetchPorts();
    } catch (e) {
      console.log(e);
      if (e.response?.data?.error) {
        toast.error(e.response.data.error || "Failed to delete port");
        return;
      }
      toast.error("Failed to delete port");
      setError("Failed to delete port");
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setShowForm(true);
    setEditPort(null);
  };

  const handleToggleIsListed = async (portID, isListed) => {
    try {
      const res = await toggleIslisted(portID, !isListed);
      if (res.data) {
        toast.success(
          res.message || "Proxy listed status updated successfully!",
          {
            style: {
              background: "#1e2233",
              color: "#fff",
            },
          }
        );
      }

      if (res.error) {
        toast.error(res.error || "Failed to update port");
        return;
      }
      // Refresh port data
      await fetchPorts();
    } catch (e) {
      toast.error(e.message, {
        style: {
          background: "#1e2233",
          color: "#fff",
        },
      });
    }
  };

  const handleSaveBandwidth = async (form) => {
    setLoading(true);
    setShowBandwidthForm(false);
    try {
      const data = {
        portID: editBandwidth.portID,
        IMEI: editModem.imei,
        portName: editBandwidth.portName,
        http_port: editBandwidth.portHttp,
        socks_port: editBandwidth.portSocks5,
        proxy_login: editBandwidth.username,
        proxy_password: editBandwidth.password,
        PROXY_VALID_BEFORE: editBandwidth.expirationDate,
        bandlimin: `${form.bandwidthlimin}`,
        bandlimout: `${form.bandwidthlimout}`,
        bw_quota: form.bw_quota,
        QUOTA_TYPE: form.QUOTA_TYPE,
        OS: form.OS,
        white_list: form.whitelistIps
          .split("\n")
          .filter((ip) => ip.trim() !== ""),
      };
      let res = await updateAdminPortBandwidth(data);
      if (res.data) {
        toast.success(res.message || "Port updated successfully");
      }
      if (res.error) {
        toast.error(res.error || "Failed to update port");
        return;
      }
      setShowBandwidthForm(false);
      fetchPorts();
    } catch (e) {
      console.log(e);
      if (e.response?.error) {
        toast.error(e.response.error || "Failed to update port");
        return;
      }
      toast.error("Failed to update port");
      setError("Failed to update port");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (form) => {
    setLoading(true);
    setShowForm(false);
    try {
      let data;
      let res;

      if (!editPort) {
        data = {
          portID: form.portID,
          IMEI: form.imei,
          portName: form.portName,
          http_port: form.portHttp,
          socks_port: form.portSocks5,
          proxy_login: form.username,
          proxy_password: form.password,
        };

        res = await createAdminPort(data);
      } else {
        data = {
          portID: editPort.portID,
          IMEI: editModem.imei,
          portName: form.portName,
          http_port: form.portHttp,
          socks_port: form.portSocks5,
          proxy_login: form.username,
          proxy_password: form.password,
          PROXY_VALID_BEFORE: form.proxy_Expiry,
        };

        res = await updateAdminPort(data);
      }
      if (res.data) {
        toast.success(res.message || "Port saved successfully");
      }
      if (res.error) {
        toast.error(res.error || "Failed to save port");
        return;
      }
      setShowForm(false);
      fetchPorts();
    } catch (e) {
      console.log(e);
      if (e.response?.error) {
        toast.error(e.response.error || "Failed to save port");
        return;
      }
      toast.error("Failed to save port");
      setError("Failed to save port");
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = async (portID) => {
    setViewLoadingId(portID);
    try {
      const response = await getAdminPorts(`?portId=${portID}`);
      if (response.error) {
        throw new Error(response.error || "Failed to load port details");
      }
      setViewDetails(response?.data);
    } catch (error) {
      console.log(error);
      if (error.response?.data?.error) {
        toast.error(error.response.data.error || "Failed to load port details");
        return;
      }
      toast.error("Failed to load port details");
      setError("Failed to load port details");
    } finally {
      setViewLoadingId(null);
    }
  };

  const handleResetIp = async (port) => {
    try {
      setResettingIp(port._id);

      const modem = modems.find((modem) =>
        modem.digitalProducts.find((id) => id === port._id)
      );

      const response = await resetAdminPortIP(modem.imei);

      if (response.error) {
        toast.error(response.error || "Failed to reset IP");
        return;
      }

      // Show success message
      toast.success("IP reset successfully");

      // Refresh port data
      await fetchPorts();
    } catch (err) {
      console.log(err);
      if (err.response?.data?.error) {
        toast.error(err.response.data.error || "Failed to reset IP");
        return;
      }
      toast.error("Failed to reset IP");
      setError("Failed to reset IP");
    } finally {
      setResettingIp(null);
    }
  };

  const handleAssignPort = async () => {
    if (!selectedUserId) {
      setError({ type: "error", message: "Please select a user" });
      return;
    }

    setAssigningPort(true);
    try {
      const response = await assignAdminPort(
        assignPort.portID,
        selectedUserId,
        selectedDuration
      );
      if (response.error) {
        toast.error(response.message || "Failed to assign port");
        return;
      }
      toast.success("Port assigned successfully");
      setShowAssignForm(false);
      fetchPorts();
    } catch (err) {
      console.log(err);
      if (err.response?.data?.error) {
        toast.error(err.response.data.error || "Failed to assign port");
        return;
      }
      toast.error("Failed to assign port");
      setError("Failed to assign port");
    } finally {
      setAssigningPort(false);
    }
  };

  const handleUnassignPort = async (port) => {
    if (!window.confirm("Are you sure you want to unassign this port?")) return;

    setAssigningPort(true);
    try {
      const response = await assignAdminPort(port.portID, null);

      if (response.error) {
        toast.error(response.message || "Failed to unassign port");
        return;
      }

      toast.success("Port unassigned successfully");
      fetchPorts(); // Refresh the ports list
    } catch (err) {
      setError({ type: "error", message: err.message });
    } finally {
      setAssigningPort(false);
    }
  };

  const handleOpenAssignForm = (port) => {
    setAssignPort(port);
    setSelectedUserId("");
    setShowAssignForm(true);
  };

  const handleServerChange = (e) => {
    const serverId = e.target.value;
    setSelectedServer(serverId);
    setIsFiltering(true);

    // Update URL without reloading the page
    if (serverId) {
      window.history.pushState({}, "", `/admin/ports?serverId=${serverId}`);
    } else {
      window.history.pushState({}, "", `/admin/ports`);
    }
  };

  const handleAchieve = async (port) => {
    if (
      !window.confirm(
        `Are you sure you want to ${
          activeTab === "archived" ? "unarchive" : "archive"
        } this port?`
      )
    )
      return;

    setAchievingPort(true);
    try {
      const response = await achieveAdminPort(port._id, !port.isArchived);

      if (response.error) {
        toast.error(
          response.message ||
            `Failed to ${
              activeTab === "archived" ? "unarchive" : "archive"
            } port`
        );
        return;
      }

      toast.success(
        `Port ${
          activeTab === "archived" ? "unarchived" : "archived"
        } successfully`
      );
      fetchPorts(); // Refresh the ports list
    } catch (err) {
      console.log(err);
      if (err.response?.data?.error) {
        toast.error(err.response.data.error || "Failed to archive port");
        return;
      }
      toast.error("Failed to archive port");
      setError("Failed to archive port");
    } finally {
      setAchievingPort(false);
    }
  };

  const handleCheckboxChange = (e, port) => {
    const portId = port._id;
    if (e.target.checked) {
      setSelectedPorts((prev) => [...prev, portId]);
    } else {
      setSelectedPorts((prev) => prev.filter((id) => id !== portId));
    }
  };

  const handleAllCheckboxChange = (e, ports) => {
    if (e.target.checked) {
      setSelectedPorts(
        ports.filter((port) => !port.userId).map((port) => port._id)
      );
    } else {
      setSelectedPorts([]);
    }
  };

  const handleArchiveSelected = async (e) => {
    if (!window.confirm("Are you sure you want to archive these ports?"))
      return;
    try {
      const response = await achieveSelectedAdminPort(
        selectedPorts,
        activeTab === "active"
      );
      if (response.error) {
        toast.error(response.message || "Failed to archive ports");
        return;
      }
      if (response.data) {
        toast.success(response.message || "Ports archived successfully");
        fetchPorts();
      }
    } catch (err) {
      console.log(err);
      if (err.response?.data?.error) {
        toast.error(err.response.data.error || "Failed to archive ports");
        return;
      }
      toast.error("Failed to archive ports");
      setError("Failed to archive ports");
    } finally {
      setSelectedPorts([]);
    }
  };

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
          <h2 className="text-3xl font-extrabold tracking-tight mb-1">Ports</h2>
          <p className="text-gray-400 text-base">
            Admin view and management of proxy ports
          </p>
        </div>
        <div className="flex flex-col md:flex-row gap-6 md:gap-3 w-full md:w-auto">
          <div className="flex items-center gap-3">
            <select
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value)}
              className="bg-[#23293a] border-none rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#ff7043] w-full md:w-auto"
            >
              <option value="">Sort by</option>
              <option value="name-asc">Name (A-Z)</option>
              <option value="name-desc">Name (Z-A)</option>
              <option value="status-asc">Status (Listed First)</option>
              <option value="status-desc">Status (Unlisted First)</option>
              <option value="http_port-asc">HTTP Port (Low to High)</option>
              <option value="http_port-desc">HTTP Port (High to Low)</option>
              {/* <option value="socks_port-asc">SOCKS Port (Low to High)</option>
              <option value="socks_port-desc">SOCKS Port (High to Low)</option> */}
            </select>
            <select
              value={selectedServer}
              onChange={handleServerChange}
              className="bg-[#23293a] border-none rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#ff7043] w-full md:w-auto"
              disabled={isFiltering}
            >
              <option value="">All Servers</option>
              {servers.map((server) => (
                <option key={server._id} value={server._id}>
                  {server.name}
                </option>
              ))}
            </select>
            {isFiltering && (
              <span className="text-gray-400 ml-2">
                <svg
                  className="animate-spin h-5 w-5"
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
            )}
          </div>
          <form
            className="flex flex-col md:flex-row gap-6 md:gap-3 w-full md:w-auto"
            onSubmit={handleSearch}
          >
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ports..."
              className="bg-[#23293a] border-none rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#ff7043]"
            />
            <div className="flex">
              <button
                type="submit"
                className="bg-[#ff7043] text-white px-4 py-2 rounded-lg font-semibold hover:bg-[#ff5722] transition flex-1 md:flex-inital"
              >
                Search
              </button>
              <button
                type="button"
                onClick={handleAdd}
                className="bg-green-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-700 transition ml-4 flex-1 md:flex-inital"
              >
                Add Port
              </button>
            </div>
          </form>
        </div>
      </header>
      <div className="mb-6">
        <div className="flex border-b border-[#23293a]">
          <button
            className={`py-3 px-6 font-medium text-base transition-colors ${
              activeTab === "active"
                ? "border-b-2 border-[#ff7043] text-[#ff7043]"
                : "text-gray-400 hover:text-white"
            }`}
            onClick={() => setActiveTab("active")}
          >
            Active Ports
          </button>
          <button
            className={`py-3 px-6 font-medium text-base transition-colors ${
              activeTab === "archived"
                ? "border-b-2 border-[#ff7043] text-[#ff7043]"
                : "text-gray-400 hover:text-white"
            }`}
            onClick={() => setActiveTab("archived")}
          >
            Archived Ports
          </button>
          <div className="ml-auto">
            <button
              className={`py-2.5 px-6 font-medium text-sm rounded-lg bg-gradient-to-r from-[#ff7043] to-[#ff8a65] text-white hover:from-[#ff8a65] hover:to-[#ff7043] transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-[#ff7043] focus:ring-opacity-50`}
              onClick={(e) => handleArchiveSelected(e)}
            >
              {activeTab === "active"
                ? "Archive Selected"
                : "Unarchive Selected"}
            </button>
          </div>
        </div>
      </div>

      <section className="flex-1 bg-[#181d28]/70 rounded-2xl shadow-xl p-8 border border-[#23293a] min-h-[300px] flex flex-col">
        {error && (
          <div
            className={`mb-4 p-3 rounded-lg ${
              error.type === "success"
                ? "bg-green-900/50 text-green-300"
                : "bg-red-900/50 text-red-300"
            }`}
          >
            <div className="flex items-center">
              {error.type === "success" ? (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 mr-2"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
              ) : (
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
              )}
              {error.message}
            </div>
          </div>
        )}
        {deleteWarning && (
          <div className="mb-4 p-3 rounded-lg bg-yellow-900/70 text-yellow-300 flex items-center gap-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 16h-1v-4h-1m1-4h.01M12 8v4m0 4h.01M12 20a8 8 0 100-16 8 8 0 000 16z"
              />
            </svg>
            {deleteWarning}
          </div>
        )}
        {loading ? (
          <span className="text-gray-400 text-lg">Loading ports...</span>
        ) : ports.length === 0 ? (
          <div className="flex justify-center items-center h-48">
            <span className="text-gray-400 text-lg">No ports found</span>
          </div>
        ) : filteredPorts.length === 0 ? (
          <div className="flex justify-center items-center h-48">
            <span className="text-gray-400 text-lg">
              {activeTab === "archived"
                ? "No archived ports found"
                : "No active ports found"}
            </span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-700">
              <thead>
                <tr>
                  <th>
                    <input
                      type="checkbox"
                      onChange={(e) =>
                        handleAllCheckboxChange(e, filteredPorts)
                      }
                      checked={
                        selectedPorts.length ===
                        filteredPorts.filter((port) => !port.userId).length
                      }
                    />
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Port UID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Port Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    HTTP
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    SOCKS5
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Assigned To
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Online
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Proxy Expiry
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Port Expiry
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700">
                {filteredPorts.map((port) => (
                  <tr key={port._id} className="hover:bg-[#23293a]/50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <input
                        type="checkbox"
                        disabled={port.userId}
                        onChange={(e) => handleCheckboxChange(e, port)}
                        checked={selectedPorts.includes(port._id)}
                      />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      {port.portUID}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      {port.portName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {port.portHttp}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {port.portSocks5}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <span
                        className={`px-2 py-1 rounded-full text-xs ${
                          port.isListed
                            ? "bg-green-900 text-green-300"
                            : "bg-red-900 text-red-300"
                        }`}
                      >
                        {port.isListed ? "Listed" : "Unlisted"}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {port.userId ? (
                        <div className="flex items-center gap-2">
                          <span className="bg-blue-900/50 text-blue-300 px-2 py-1 rounded-md">
                            {port.userId?.fullName || "User"}
                          </span>
                          <button
                            onClick={() => handleUnassignPort(port)}
                            disabled={assigningPort}
                            className="text-red-400 hover:text-red-300"
                            title="Unassign port"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="h-4 w-4"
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
                      ) : (
                        <button
                          onClick={() => {
                            if (!port?.isListed) {
                              setToastError(
                                "Cannot assign: Port must be listed first."
                              );
                              setTimeout(() => setToastError(""), 1500);
                              return;
                            }
                            handleOpenAssignForm(port);
                          }}
                          className="bg-blue-600 hover:bg-blue-700 text-white px-2 py-1 rounded-md text-xs font-semibold transition"
                        >
                          Assign User
                        </button>
                      )}
                    </td>
                    <td className="px-7 py-4 whitespace-nowrap align-middle text-base">
                      <div className="flex items-center">
                        <div
                          className={`h-3 w-3 rounded-full ${
                            port.isOnline ? "bg-green-500" : "bg-red-500"
                          } mr-2`}
                        ></div>
                        {port.isOnline ? "Online" : "Offline"}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {port.expiry
                        ? new Date(port.expiry).toLocaleString()
                        : "-"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {port.expirationDate
                        ? new Date(port.expirationDate).toLocaleString()
                        : "-"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm flex gap-2">
                      <button
                        onClick={() =>
                          handleToggleIsListed(port.portID, port.isListed)
                        }
                        className="bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded-md text-sm font-semibold transition shadow-sm focus:outline-none focus:ring-2 focus:ring-gray-400 cursor-pointer flex items-center gap-2"
                      >
                        {port.isListed ? "Un-list" : "List"}
                      </button>
                      <button
                        onClick={() => handleViewDetails(port.portID)}
                        className="bg-gray-700 hover:bg-gray-800 text-white px-3 py-2 rounded-md text-sm font-semibold transition shadow-sm focus:outline-none focus:ring-2 focus:ring-gray-400 cursor-pointer flex items-center gap-2"
                        disabled={viewLoadingId === port.portID}
                      >
                        {viewLoadingId === port.portID ? (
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
                        ) : null}
                        View
                      </button>
                      <button
                        onClick={() => handleEdit(port)}
                        className="bg-yellow-600 text-white px-3 py-2 rounded-md text-sm font-semibold transition shadow-sm focus:outline-none focus:ring-2 focus:ring-gray-400 cursor-pointer hover:bg-yellow-700"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleAchieve(port)}
                        className={`${
                          activeTab === "archived"
                            ? "bg-blue-600 hover:bg-blue-700"
                            : "bg-red-600 hover:bg-red-700"
                        } text-white px-3 py-2 rounded-md text-sm font-semibold transition shadow-sm focus:outline-none focus:ring-2 focus:ring-gray-400 cursor-pointer ${
                          port.userId ? "opacity-50 cursor-not-allowed" : ""
                        }`}
                        disabled={port.userId}
                      >
                        {activeTab === "archived" ? "Unarchive" : "Archive"}
                      </button>
                      <button
                        onClick={() => handleEditBandwidth(port)}
                        className="bg-blue-600 text-white px-3 py-2 rounded-md text-sm font-semibold transition shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400 cursor-pointer hover:bg-blue-700 flex items-center"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-4 w-4 mr-1"
                          viewBox="0 0 20 20"
                          fill="currentColor"
                        >
                          <path
                            fillRule="evenodd"
                            d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z"
                            clipRule="evenodd"
                          />
                        </svg>
                        Settings
                      </button>
                      <button
                        onClick={() => handleResetIp(port)}
                        disabled={resettingIp === port._id}
                        className={`${
                          resettingIp === port._id
                            ? "bg-indigo-400"
                            : "bg-indigo-600 hover:bg-indigo-700"
                        } text-white px-3 py-2 rounded-md text-sm font-semibold transition shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 cursor-pointer flex items-center`}
                      >
                        {resettingIp === port._id ? (
                          <>
                            <svg
                              className="animate-spin h-4 w-4 mr-1"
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
                            Resetting...
                          </>
                        ) : (
                          <>
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="h-4 w-4 mr-1"
                              viewBox="0 0 20 20"
                              fill="currentColor"
                            >
                              <path
                                fillRule="evenodd"
                                d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z"
                                clipRule="evenodd"
                              />
                            </svg>
                            Rotate IP
                          </>
                        )}
                      </button>
                      <button
                        onClick={() => handleDelete(port)}
                        className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-md text-sm font-semibold transition shadow-sm focus:outline-none focus:ring-2 focus:ring-red-400 cursor-pointer"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      {viewDetails && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-[#181d28] rounded-lg p-6 max-w-5xl w-full max-h-[80vh] overflow-y-auto">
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

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Basic Info Section */}
              <div className="bg-[#23293a]/50 p-4 rounded-lg">
                <h4 className="text-gray-300 text-lg font-semibold mb-3 border-b border-gray-700 pb-2">
                  Basic Info
                </h4>
                <div className="space-y-2">
                  <p>
                    <span className="text-gray-400">Port Name:</span>{" "}
                    {viewDetails.port?.portName ||
                      viewDetails.port?.result?.portName}
                  </p>
                  <p>
                    <span className="text-gray-400">Port ID:</span>{" "}
                    {viewDetails.port?.portID}
                  </p>
                  <p>
                    <span className="text-gray-400">Status:</span>{" "}
                    <span
                      className={`px-2 py-1 rounded-full text-xs ${
                        viewDetails.port?.isListed
                          ? "bg-green-900 text-green-300"
                          : "bg-red-900 text-red-300"
                      }`}
                    >
                      {viewDetails.port?.isListed ? "Listed" : "Unlisted"}
                    </span>
                  </p>
                  <p>
                    <span className="text-gray-400">IP Address:</span>{" "}
                    {viewDetails.port?.ipAddress}
                  </p>
                  {/* <p>
                      <span className="text-gray-400">Country:</span>{" "}
                      {viewDetails.port?.country}
                    </p> */}
                  {/* <p>
                      <span className="text-gray-400">Region:</span>{" "}
                      {viewDetails.port?.region}
                    </p> */}
                  <p>
                    <span className="text-gray-400">Carrier:</span>{" "}
                    {viewDetails.port?.carrier}
                  </p>
                </div>
              </div>

              {/* Connection Details Section */}
              <div className="bg-[#23293a]/50 p-4 rounded-lg">
                <h4 className="text-gray-300 text-lg font-semibold mb-3 border-b border-gray-700 pb-2">
                  Connection Details
                </h4>
                <div className="space-y-2">
                  <p>
                    <span className="text-gray-400">HTTP:</span>{" "}
                    {viewDetails.port?.portHttp}
                  </p>
                  <p>
                    <span className="text-gray-400">SOCKS5:</span>{" "}
                    {viewDetails.port?.portSocks5}
                  </p>
                  <p>
                    <span className="text-gray-400">Username:</span>{" "}
                    {viewDetails.port?.username}
                  </p>
                  <p>
                    <span className="text-gray-400">Password:</span>{" "}
                    {viewDetails.port?.password}
                  </p>
                  <p>
                    <span className="text-gray-400">Rotation Enabled:</span>{" "}
                    {viewDetails.port?.rotationEnabled ? "Yes" : "No"}
                  </p>
                  {viewDetails.port?.rotationEnabled && (
                    <p>
                      <span className="text-gray-400">Rotation Interval:</span>{" "}
                      {viewDetails.port?.rotationIntervalMinutes} minutes
                    </p>
                  )}
                  <p>
                    <span className="text-gray-400">Expiration:</span>{" "}
                    {new Date(
                      viewDetails.port?.expirationDate
                    ).toLocaleString()}
                  </p>
                </div>
              </div>

              {/* Bandwidth Usage Section */}
              <div className="bg-[#23293a]/50 p-4 rounded-lg md:col-span-2">
                <h4 className="text-gray-300 text-lg font-semibold mb-3 border-b border-gray-700 pb-2">
                  Bandwidth Usage
                </h4>
                {viewDetails.bandwidth ? (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-[#1E2433] p-3 rounded-lg">
                      <h5 className="text-gray-400 text-sm font-medium mb-2">
                        Daily Usage
                      </h5>
                      <p>
                        <span className="text-gray-400">Today In:</span>{" "}
                        {viewDetails.bandwidth.bandwidth_bytes_day_in}
                      </p>
                      <p>
                        <span className="text-gray-400">Today Out:</span>{" "}
                        {viewDetails.bandwidth.bandwidth_bytes_day_out}
                      </p>
                      <p>
                        <span className="text-gray-400">Yesterday In:</span>{" "}
                        {viewDetails.bandwidth.bandwidth_bytes_yesterday_in}
                      </p>
                      <p>
                        <span className="text-gray-400">Yesterday Out:</span>{" "}
                        {viewDetails.bandwidth.bandwidth_bytes_yesterday_out}
                      </p>
                    </div>
                    <div className="bg-[#1E2433] p-3 rounded-lg">
                      <h5 className="text-gray-400 text-sm font-medium mb-2">
                        Monthly Usage
                      </h5>
                      <p>
                        <span className="text-gray-400">
                          Current Downloads:
                        </span>{" "}
                        {viewDetails.bandwidth.bandwidth_bytes_month_in}
                      </p>
                      <p>
                        <span className="text-gray-400">Current Uploads:</span>{" "}
                        {viewDetails.bandwidth.bandwidth_bytes_month_out}
                      </p>
                      <p>
                        <span className="text-gray-400">
                          Previous Downloads:
                        </span>{" "}
                        {viewDetails.bandwidth.bandwidth_bytes_prevmonth_in ||
                          "0 B"}
                      </p>
                      <p>
                        <span className="text-gray-400">Previous Uploads:</span>{" "}
                        {viewDetails.bandwidth.bandwidth_bytes_prevmonth_out ||
                          "0 B"}
                      </p>
                    </div>
                    <div className="bg-[#1E2433] p-3 rounded-lg">
                      <h5 className="text-gray-400 text-sm font-medium mb-2">
                        Lifetime & Quota
                      </h5>
                      <p>
                        <span className="text-gray-400">Lifetime In:</span>{" "}
                        {viewDetails.bandwidth.bandwidth_bytes_lifetime_in}
                      </p>
                      <p>
                        <span className="text-gray-400">Lifetime Out:</span>{" "}
                        {viewDetails.bandwidth.bandwidth_bytes_lifetime_out}
                      </p>
                      {viewDetails.bandwidth.quota && (
                        <>
                          <p>
                            <span className="text-gray-400">Quota Type:</span>{" "}
                            {viewDetails.bandwidth.quota_type}
                          </p>
                          <p>
                            <span className="text-gray-400">Quota:</span>{" "}
                            {viewDetails.bandwidth.quota}
                          </p>
                          <p>
                            <span className="text-gray-400">Remaining:</span>{" "}
                            {viewDetails.bandwidth.left_to_quota}
                          </p>
                        </>
                      )}
                    </div>
                  </div>
                ) : (
                  <p className="text-gray-400">No bandwidth data available</p>
                )}
              </div>

              {/* IP Rotation Log Section */}
              <div className="bg-[#23293a]/50 p-4 rounded-lg md:col-span-2">
                <h4 className="text-gray-300 text-lg font-semibold mb-3 border-b border-gray-700 pb-2">
                  IP Rotation Log
                </h4>
                {viewDetails.ipRotationLog &&
                viewDetails.ipRotationLog.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-700">
                      <thead>
                        <tr>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                            Start Time
                          </th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                            End Time
                          </th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                            Duration
                          </th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                            Previous IP
                          </th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                            New IP
                          </th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                            Caller
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-700">
                        {viewDetails.ipRotationLog.map((log, index) => (
                          <tr key={index} className="hover:bg-[#23293a]/80">
                            <td className="px-4 py-2 whitespace-nowrap text-sm">
                              {log.start_time.replace("@", " ")}
                            </td>
                            <td className="px-4 py-2 whitespace-nowrap text-sm">
                              {log.end_time.replace("@", " ")}
                            </td>
                            <td className="px-4 py-2 whitespace-nowrap text-sm">
                              {log.total_time}s
                            </td>
                            <td className="px-4 py-2 whitespace-nowrap text-sm">
                              {log.old_ip}
                            </td>
                            <td className="px-4 py-2 whitespace-nowrap text-sm">
                              {log.new_ip}
                            </td>
                            <td className="px-4 py-2 whitespace-nowrap text-sm">
                              {log.CALLER}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-gray-400">No IP rotation logs available</p>
                )}
              </div>

              {/* Top Hosts Section */}
              <div className="bg-[#23293a]/50 p-4 rounded-lg md:col-span-2">
                <h4 className="text-gray-300 text-lg font-semibold mb-3 border-b border-gray-700 pb-2">
                  Top Hosts
                </h4>
                {viewDetails.topHosts &&
                Object.keys(viewDetails.topHosts).length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-700">
                      <thead>
                        <tr>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                            Host
                          </th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                            Requests
                          </th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                            Data Transferred
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-700">
                        {Object.entries(viewDetails.topHosts).map(
                          ([host, data], index) => (
                            <tr key={index} className="hover:bg-[#23293a]/80">
                              <td className="px-4 py-2 text-sm">{host}</td>
                              <td className="px-4 py-2 text-sm">
                                {data.requests || "N/A"}
                              </td>
                              <td className="px-4 py-2 text-sm">
                                {data.bytes || "N/A"}
                              </td>
                            </tr>
                          )
                        )}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-gray-400">No top hosts data available</p>
                )}
              </div>

              {/* Connection Strings Section */}
              <div className="bg-[#23293a]/50 p-4 rounded-lg md:col-span-2">
                <h4 className="text-gray-300 text-lg font-semibold mb-3 border-b border-gray-700 pb-2">
                  Connection Strings
                </h4>
                <div className="space-y-4">
                  <div>
                    <h5 className="text-gray-400 text-sm font-medium mb-1">
                      HTTP Connection String
                    </h5>
                    <code className="bg-[#1E2433] p-2 rounded block overflow-x-auto">
                      {viewDetails.port?.result?.http_creds}
                    </code>
                  </div>
                  <div>
                    <h5 className="text-gray-400 text-sm font-medium mb-1">
                      SOCKS5 Connection String
                    </h5>
                    <code className="bg-[#1E2433] p-2 rounded block overflow-x-auto">
                      {viewDetails.port?.result?.socks5_creds}
                    </code>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-[#181d28] rounded-lg p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-2xl font-bold bg-gradient-to-r from-[#ff7043] to-[#ff5722] bg-clip-text text-transparent">
                {editPort ? "Edit Port" : "Add Port"}
              </h3>
              <button
                onClick={() => {
                  setEditPort(null);
                  setShowForm(false);
                }}
                className="text-gray-400 hover:text-white"
              >
                Close
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.target);
                const data = Object.fromEntries(formData.entries());
                handleSave({
                  ...data,
                  _id: editPort?._id,
                });
              }}
              className="space-y-4"
            >
              <div className="grid grid-cols-2 gap-4">
                {!editPort ? (
                  <>
                    {/* <div>
                        <label className="block text-gray-400 mb-1">
                          Port Id
                        </label>
                        <input
                          type="text"
                          name="portID"
                          className="w-full bg-[#23293a] border-none rounded-lg px-4 py-2 text-white"
                        />
                      </div> */}
                    <div>
                      <label className="block text-gray-400 mb-1">IMEI</label>
                      <select
                        name="imei"
                        className="w-full bg-[#23293a] border-none rounded-lg px-4 py-2 text-white"
                        required
                        defaultValue={editModem?.imei}
                      >
                        <option value="" disabled>
                          Select an IMEI
                        </option>
                        {modems.map((modem) => (
                          <option key={modem._id} value={modem.imei}>
                            {modem.imei} {modem.nick ? `- ${modem.nick}` : ""}
                          </option>
                        ))}
                      </select>
                    </div>
                  </>
                ) : (
                  <></>
                )}
                {!editPort && (
                  <>
                    <div>
                      <label className="block text-gray-400 mb-1">
                        Port Name
                      </label>
                      <input
                        type="text"
                        name="portID"
                        defaultValue={editPort?.portID}
                        className="w-full bg-[#23293a] border-none rounded-lg px-4 py-2 text-white"
                      />
                    </div>
                  </>
                )}
                <div>
                  <label className="block text-gray-400 mb-1">HTTP Port</label>
                  <input
                    type="number"
                    name="portHttp"
                    defaultValue={editPort?.portHttp}
                    className="w-full bg-[#23293a] border-none rounded-lg px-4 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 mb-1">
                    SOCKS5 Port
                  </label>
                  <input
                    type="number"
                    name="portSocks5"
                    defaultValue={editPort?.portSocks5}
                    className="w-full bg-[#23293a] border-none rounded-lg px-4 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 mb-1">Username</label>
                  <input
                    type="text"
                    name="username"
                    defaultValue={editPort?.username}
                    className="w-full bg-[#23293a] border-none rounded-lg px-4 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 mb-1">Password</label>
                  <input
                    type="text"
                    name="password"
                    defaultValue={editPort?.password}
                    className="w-full bg-[#23293a] border-none rounded-lg px-4 py-2 text-white"
                  />
                </div>

                {editPort && (
                  <>
                    <div>
                      <label className="block text-gray-400 mb-1">
                        Port Expiry
                      </label>
                      <input
                        type="date"
                        name="proxy_Expiry"
                        defaultValue={
                          editPort?.expirationDate
                            ? new Date(editPort.expirationDate)
                                .toISOString()
                                .split("T")[0]
                            : ""
                        }
                        className="w-full bg-[#23293a] border-none rounded-lg px-4 py-2 text-white"
                      />
                    </div>
                    {/* <div>
                      <label className="block text-gray-400 mb-1">
                        Listed Status
                      </label>
                      <div className="flex items-center">
                        <span className="text-sm mr-2 text-gray-400">
                          Unlisted
                        </span>
                        <div className="relative inline-block w-10 mr-2 align-middle select-none">
                          <input
                            type="checkbox"
                            name="isListed"
                            id="isListed"
                            defaultChecked={editPort?.isListed}
                            className="absolute block w-6 h-6 bg-white border-4 border-gray-700 rounded-full appearance-none cursor-pointer checked:right-0 checked:border-[#ff7043] transition-all duration-200 ease-in-out"
                          />
                          <label
                            htmlFor="isListed"
                            className="block h-6 overflow-hidden bg-gray-700 rounded-full cursor-pointer"
                          ></label>
                        </div>
                        <span className="text-sm text-gray-400">Listed</span>
                      </div>
                    </div> */}
                  </>
                )}
              </div>
              {!editPort && (
                <div className="col-span-2 text-xs text-gray-400 mt-2">
                  <span className="bg-blue-900/50 text-blue-300 px-2 py-1 rounded-md mr-1">
                    Note:
                  </span>
                  If left blank, credentials (Port ID, HTTP/SOCKS5 ports,
                  Username, Password) will be auto-generated and unique.
                </div>
              )}
              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setEditPort(null);
                    setShowForm(false);
                  }}
                  className="bg-gray-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-gray-700 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-green-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-700 transition"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showBandwidthForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-[#181d28] rounded-lg p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6 border-b border-gray-700 pb-4">
              <h3 className="text-2xl font-bold bg-gradient-to-r from-[#ff7043] to-[#ff5722] bg-clip-text text-transparent">
                Port Settings
              </h3>
              <button
                onClick={() => {
                  setEditBandwidth(null);
                  setShowBandwidthForm(false);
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
                const whitelistInputs = Array.from(
                  document.querySelectorAll(".ip-input")
                );
                const whitelistIps = whitelistInputs
                  .filter((input) => input.value.trim() !== "")
                  .map((input) => input.value.trim())
                  .join("\n");

                const data = {
                  bandwidthlimin: formData.get("bandwidthlimin"),
                  bandwidthlimout: formData.get("bandwidthlimout"),
                  bw_quota: formData.get("bw_quota"),
                  QUOTA_TYPE: formData.get("QUOTA_TYPE"),
                  whitelistIps: whitelistIps,
                  OS: formData.get("OS"),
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
                        defaultValue={editBandwidth?.bandwidthlimin}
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
                        defaultValue={editBandwidth?.bandwidthlimout}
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
                        defaultValue={editBandwidth?.quotaType}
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
                        defaultValue={editBandwidth?.bw_quota}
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
                {console.log("OS :", editBandwidth)}

                <div className="mt-6">
                  <label className="block text-gray-400 mb-2 font-medium">
                    OS Spoofing
                  </label>
                  <div className="relative">
                    <select
                      name="OS"
                      defaultValue={editBandwidth?.OS}
                      className="w-full bg-[#23293a] border border-gray-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-[#ff7043] focus:border-transparent transition-all"
                    >
                      <option value="">No spoofing</option>
                      <option value="android:1">
                        Android, p0f compliant but slow
                      </option>
                      <option value="android:3">
                        Real Android, almost like Linux
                      </option>
                      <option value="macosx:3">MacOSX:3</option>
                      <option value="macosx:4">
                        Real MacOSX 12.6 / iPhone 13 Pro Max
                      </option>
                      <option value="ios:1">iOS:1, p0f compliant</option>
                      <option value="ios:2">iOS:2, real iPhone</option>
                      <option value="windows:1">Real Windows 10</option>
                    </select>
                  </div>
                  <p className="text-xs text-gray-400 mt-2">
                    <span className="bg-blue-900/50 text-blue-300 px-2 py-1 rounded-md mr-1">
                      Info:
                    </span>
                    OS spoofing changes the TCP/IP fingerprint of the connection
                  </p>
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

              <div className="bg-[#23293a]/30 p-5 rounded-xl border border-gray-700">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-lg font-semibold text-gray-200">
                    IP Whitelist
                  </h4>
                  <button
                    type="button"
                    onClick={() => {
                      const ipContainer =
                        document.getElementById("ip-container");
                      const ipDiv = document.createElement("div");
                      ipDiv.className = "flex mb-2";
                      ipDiv.innerHTML = `
                          <input
                            type="text"
                            class="ip-input w-full bg-[#23293a] border border-gray-700 rounded-lg rounded-r-none px-4 py-3 text-white focus:ring-2 focus:ring-[#ff7043] focus:border-transparent transition-all"
                            placeholder="e.g. 192.168.0.0/16"
                          />
                          <button
                            type="button"
                            class="bg-red-600 hover:bg-red-700 text-white px-4 py-3 rounded-r-lg transition"
                            onclick="this.parentElement.remove()"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                            </svg>
                          </button>
                        `;
                      ipContainer.appendChild(ipDiv);
                    }}
                    className="flex items-center bg-green-700 hover:bg-green-800 text-white px-3 py-2 rounded-lg text-sm transition focus:ring-2 focus:ring-green-500 focus:ring-offset-1 focus:ring-offset-[#181d28]"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-4 w-4 mr-1"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z"
                        clipRule="evenodd"
                      />
                    </svg>
                    Add IP
                  </button>
                </div>
                <div
                  id="ip-container"
                  className="space-y-2 bg-[#1E2433] p-4 rounded-lg max-h-48 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-gray-900"
                >
                  {editBandwidth?.ipWhitelist?.length ? (
                    editBandwidth.ipWhitelist.map((ip, index) => (
                      <div key={index} className="flex mb-2">
                        <input
                          type="text"
                          defaultValue={ip}
                          className="ip-input w-full bg-[#23293a] border border-gray-700 rounded-lg rounded-r-none px-4 py-3 text-white focus:ring-2 focus:ring-[#ff7043] focus:border-transparent transition-all"
                          placeholder="e.g. 192.168.0.0/16"
                        />
                        <button
                          type="button"
                          onClick={(e) => e.target.parentElement.remove()}
                          className="bg-red-600 hover:bg-red-700 text-white px-4 py-3 rounded-r-lg transition"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-5 w-5"
                            viewBox="0 0 20 20"
                            fill="currentColor"
                          >
                            <path
                              fillRule="evenodd"
                              d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </button>
                      </div>
                    ))
                  ) : (
                    <div className="flex mb-2">
                      <input
                        type="text"
                        className="ip-input w-full bg-[#23293a] border border-gray-700 rounded-lg rounded-r-none px-4 py-3 text-white focus:ring-2 focus:ring-[#ff7043] focus:border-transparent transition-all"
                        placeholder="e.g. 192.168.0.0/16"
                      />
                      <button
                        type="button"
                        onClick={(e) => e.target.parentElement.remove()}
                        className="bg-red-600 hover:bg-red-700 text-white px-4 py-3 rounded-r-lg transition"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-5 w-5"
                          viewBox="0 0 20 20"
                          fill="currentColor"
                        >
                          <path
                            fillRule="evenodd"
                            d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </button>
                    </div>
                  )}
                </div>
                <p className="text-gray-400 text-sm mt-3 flex items-center">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4 mr-1 text-blue-400"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                      clipRule="evenodd"
                    />
                  </svg>
                  Enter IP addresses or CIDR ranges for whitelist access
                </p>
              </div>

              <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-700">
                <button
                  type="button"
                  onClick={() => {
                    setEditBandwidth(null);
                    setShowBandwidthForm(false);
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

      {showAssignForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-[#181d28] rounded-lg p-6 max-w-md w-full">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-2xl font-bold bg-gradient-to-r from-[#ff7043] to-[#ff5722] bg-clip-text text-transparent">
                Assign Port to User
              </h3>
              <button
                onClick={() => setShowAssignForm(false)}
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

            <div className="mb-6">
              <p className="text-gray-400 mb-2">
                Port: <span className="text-white">{assignPort?.portName}</span>
              </p>
              <p className="text-gray-400 mb-4">
                ID: <span className="text-white">{assignPort?.portID}</span>
              </p>

              {users && users.length > 0 ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">
                      Select User
                    </label>
                    <select
                      value={selectedUserId}
                      onChange={(e) => setSelectedUserId(e.target.value)}
                      className="w-full bg-[#1e2430] border border-gray-700 rounded-md px-3 py-2 text-white text-sm focus:ring-2 focus:ring-[#ff7043] focus:border-transparent transition-colors"
                    >
                      <option value="" className="text-gray-500">
                        Select a user
                      </option>
                      {users.map((user) => (
                        <option
                          key={user._id}
                          value={user._id}
                          className="bg-[#1e2430]"
                        >
                          {user.fullName || user.email || "User"}
                          {user.email ? ` (${user.email})` : ""}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-1">
                        Duration Value
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={selectedDuration.value}
                        onChange={(e) =>
                          setSelectedDuration({
                            ...selectedDuration,
                            value: e.target.value,
                          })
                        }
                        className="w-full bg-[#1e2430] border border-gray-700 rounded-md px-3 py-2 text-white text-sm focus:ring-2 focus:ring-[#ff7043] focus:border-transparent transition-colors"
                        placeholder="Enter duration"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-1">
                        Duration Type
                      </label>
                      <select
                        value={selectedDuration.type}
                        onChange={(e) =>
                          setSelectedDuration({
                            ...selectedDuration,
                            type: e.target.value,
                          })
                        }
                        className="w-full bg-[#1e2430] border border-gray-700 rounded-md px-3 py-2 text-white text-sm focus:ring-2 focus:ring-[#ff7043] focus:border-transparent transition-colors"
                      >
                        <option value="daily" className="bg-[#1e2430]">
                          Day(s)
                        </option>
                        <option value="weekly" className="bg-[#1e2430]">
                          Week(s)
                        </option>
                        <option value="monthly" className="bg-[#1e2430]">
                          Month(s)
                        </option>
                      </select>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-red-900/30 text-red-300 p-4 rounded-lg mb-4">
                  <p className="flex items-center">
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
                    No users found. Please create users first.
                  </p>
                  <button
                    onClick={() => fetchUsers()}
                    className="mt-2 bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-md text-sm font-semibold transition"
                  >
                    Refresh Users
                  </button>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowAssignForm(false)}
                className="bg-gray-700 text-white px-4 py-2 rounded-lg font-medium hover:bg-gray-600"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleAssignPort}
                disabled={
                  !selectedUserId || assigningPort || users.length === 0
                }
                className={`${
                  !selectedUserId || assigningPort || users.length === 0
                    ? "bg-blue-500/50"
                    : "bg-blue-600 hover:bg-blue-700"
                } text-white px-4 py-2 rounded-lg font-medium transition flex items-center`}
              >
                {assigningPort ? (
                  <>
                    <svg
                      className="animate-spin h-4 w-4 mr-2"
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
                    Assigning...
                  </>
                ) : (
                  "Assign Port"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
