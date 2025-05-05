"use client";
import React, { useEffect, useState } from "react";
import AdminSidebar from "@/components/admin/AdminSidebar";
import {
  getAdminPorts,
  updateAdminPort,
  deleteAdminPort,
} from "@/lib/api-clients/admin";
import { privateAxios } from "@/lib/axios";

export default function AdminPortsPage() {
  const [ports, setPorts] = useState([]);
  const [modems, setModems] = useState([]);
  const [editModem, setEditModem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [viewDetails, setViewDetails] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editPort, setEditPort] = useState("");
  useEffect(() => {
    fetchPorts();
    // eslint-disable-next-line
  }, []);

  async function fetchPorts() {
    setLoading(true);
    setError(null);
    try {
      // Check if serverId exists in URL
      const urlParams = new URLSearchParams(window.location.search);
      const serverId = urlParams.get("serverId");
      const modemId = urlParams.get("modemId");

      let queryString;
      if (serverId) {
        queryString = `?serverId=${serverId}`;
      } else if (modemId) {
        queryString = `?modemId=${modemId}`;
      } else if (search) {
        queryString = `?query=${search}`;
        console.log(queryString);
      } else {
        queryString = "";
      }

      const response = await getAdminPorts(queryString);
      setPorts(response?.data?.ports || []);
      setModems(response?.data?.modems || []);
    } catch (e) {
      setError("Failed to load ports");
    } finally {
      setLoading(false);
    }
  }

  const handleSearch = (e) => {
    e.preventDefault();
    fetchPorts(search.trim());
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

  const handleDelete = async (port) => {
    if (!window.confirm("Are you sure you want to delete this port?")) return;
    setLoading(true);
    try {
      await deleteAdminPort(port.portID);
      fetchPorts();
    } catch (e) {
      setError("Failed to delete port");
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setShowForm(true);
    setEditPort(null);
  };

  const handleSave = async (form) => {
    setLoading(true);
    try {
      let data;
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
      } else {
        data = {
          portID: editPort.portID,
          IMEI: editModem.imei,
          portName: form.portName,
          http_port: form.portHttp,
          socks_port: form.portSocks5,
          proxy_login: form.username,
          proxy_password: form.password,
        };
      }
      await updateAdminPort(data);
      setShowForm(false);
      fetchPorts();
    } catch (e) {
      setError("Failed to save port");
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = async (portID) => {
    try {
      const response = await getAdminPorts(`?portId=${portID}`);
      setViewDetails(response?.data);
    } catch (error) {
      setError("Failed to load port details");
    }
  };

  return (
    <div className="flex h-screen w-screen bg-gradient-to-br from-[#181d28] to-[#23293a] text-white overflow-hidden">
      <AdminSidebar />
      <main className="flex-1 flex flex-col min-h-screen px-12 py-10 overflow-y-auto">
        <header className="flex items-center justify-between mb-10">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight mb-1">
              Ports
            </h2>
            <p className="text-gray-400 text-base">
              Admin view and management of proxy ports
            </p>
          </div>
          <form className="flex gap-3" onSubmit={handleSearch}>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ports..."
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
              Add Port
            </button>
          </form>
        </header>
        <section className="flex-1 bg-[#181d28]/70 rounded-2xl shadow-xl p-8 border border-[#23293a] min-h-[300px] flex flex-col">
          {error && <span className="text-red-400 text-lg mb-4">{error}</span>}
          {loading ? (
            <span className="text-gray-400 text-lg">Loading ports...</span>
          ) : ports.length === 0 ? (
            <div className="flex justify-center items-center h-48">
              <span className="text-gray-400 text-lg">No ports found</span>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-700">
                <thead>
                  <tr>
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
                      IP Address
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Username
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Location
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-700">
                  {ports.map((port) => (
                    <tr key={port._id} className="hover:bg-[#23293a]/50">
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
                        {port.ipAddress}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        {port.username}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <span
                          className={`px-2 py-1 rounded-full text-xs ${
                            port.status === "active"
                              ? "bg-green-900 text-green-300"
                              : "bg-red-900 text-red-300"
                          }`}
                        >
                          {port.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        {port.country}, {port.region}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm flex gap-2">
                        <button
                          onClick={() => handleViewDetails(port.portID)}
                          className="bg-gray-700 hover:bg-gray-800 text-white px-3 py-2 rounded-md text-sm font-semibold transition shadow-sm focus:outline-none focus:ring-2 focus:ring-gray-400 cursor-pointer"
                        >
                          View
                        </button>
                        <button
                          onClick={() => handleEdit(port)}
                          className="bg-yellow-600 text-white px-3 py-2 rounded-md text-sm font-semibold transition shadow-sm focus:outline-none focus:ring-2 focus:ring-gray-400 cursor-pointer hover:bg-yellow-700"
                        >
                          Edit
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
                <h3 className="text-xl font-bold">Port Details</h3>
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
                          viewDetails.port?.status === "active"
                            ? "bg-green-900 text-green-300"
                            : "bg-red-900 text-red-300"
                        }`}
                      >
                        {viewDetails.port?.status}
                      </span>
                    </p>
                    <p>
                      <span className="text-gray-400">IP Address:</span>{" "}
                      {viewDetails.port?.ipAddress}
                    </p>
                    <p>
                      <span className="text-gray-400">Country:</span>{" "}
                      {viewDetails.port?.country}
                    </p>
                    <p>
                      <span className="text-gray-400">Region:</span>{" "}
                      {viewDetails.port?.region}
                    </p>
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
                        <span className="text-gray-400">
                          Rotation Interval:
                        </span>{" "}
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
                            Current Month In:
                          </span>{" "}
                          {viewDetails.bandwidth.bandwidth_bytes_month_in}
                        </p>
                        <p>
                          <span className="text-gray-400">
                            Current Month Out:
                          </span>{" "}
                          {viewDetails.bandwidth.bandwidth_bytes_month_out}
                        </p>
                        <p>
                          <span className="text-gray-400">
                            Previous Month In:
                          </span>{" "}
                          {viewDetails.bandwidth.bandwidth_bytes_prevmonth_in ||
                            "0 B"}
                        </p>
                        <p>
                          <span className="text-gray-400">
                            Previous Month Out:
                          </span>{" "}
                          {viewDetails.bandwidth
                            .bandwidth_bytes_prevmonth_out || "0 B"}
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
                              Date & Time
                            </th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                              Previous IP
                            </th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                              New IP
                            </th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                              Trigger
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-700">
                          {viewDetails.ipRotationLog.map((log, index) => (
                            <tr key={index} className="hover:bg-[#23293a]/80">
                              <td className="px-4 py-2 whitespace-nowrap text-sm">
                                {new Date(log.timestamp).toLocaleString()}
                              </td>
                              <td className="px-4 py-2 whitespace-nowrap text-sm">
                                {log.previousIp}
                              </td>
                              <td className="px-4 py-2 whitespace-nowrap text-sm">
                                {log.newIp}
                              </td>
                              <td className="px-4 py-2 whitespace-nowrap text-sm">
                                {log.trigger}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="text-gray-400">
                      No IP rotation logs available
                    </p>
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
                <h3 className="text-xl font-bold">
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
                      <div>
                        <label className="block text-gray-400 mb-1">
                          Port Id
                        </label>
                        <input
                          type="text"
                          name="portID"
                          defaultValue={editPort?.portID}
                          className="w-full bg-[#23293a] border-none rounded-lg px-4 py-2 text-white"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-gray-400 mb-1">IMEI</label>
                        <input
                          type="text"
                          name="imei"
                          defaultValue={editModem?.imei}
                          className="w-full bg-[#23293a] border-none rounded-lg px-4 py-2 text-white"
                          required
                        />
                      </div>
                    </>
                  ) : (
                    <></>
                  )}
                  <div>
                    <label className="block text-gray-400 mb-1">
                      Port Name
                    </label>
                    <input
                      type="text"
                      name="portName"
                      defaultValue={editPort?.portName}
                      className="w-full bg-[#23293a] border-none rounded-lg px-4 py-2 text-white"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-gray-400 mb-1">
                      HTTP Port
                    </label>
                    <input
                      type="number"
                      name="portHttp"
                      defaultValue={editPort?.portHttp}
                      className="w-full bg-[#23293a] border-none rounded-lg px-4 py-2 text-white"
                      required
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
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-gray-400 mb-1">Username</label>
                    <input
                      type="text"
                      name="username"
                      defaultValue={editPort?.username}
                      className="w-full bg-[#23293a] border-none rounded-lg px-4 py-2 text-white"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-gray-400 mb-1">Password</label>
                    <input
                      type="text"
                      name="password"
                      defaultValue={editPort?.password}
                      className="w-full bg-[#23293a] border-none rounded-lg px-4 py-2 text-white"
                      required
                    />
                  </div>
                </div>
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
      </main>
    </div>
  );
}
