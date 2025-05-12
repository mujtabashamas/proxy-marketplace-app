import React, { useState } from "react";

export default function ModemDetailsModal({ modem, open, onClose }) {
  const [openModem, setOpenModem] = useState(true);
  const [openServer, setOpenServer] = useState(true);
  const [openPorts, setOpenPorts] = useState(false);
  if (!modem) return null;
  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-black/40 ${
        open ? "" : "hidden"
      }`}
    >
      <div className="bg-[#23293a] rounded-2xl p-8 w-full max-w-[700px] shadow-2xl relative max-h-[80vh] flex flex-col">
        <button
          className="absolute top-4 right-4 text-gray-400 hover:text-white z-10"
          onClick={onClose}
        >
          &times;
        </button>
        <div className="flex-1 overflow-y-auto pr-2 pt-2">
          <button
            className="absolute top-4 right-4 text-gray-400 hover:text-white"
            onClick={onClose}
          >
            &times;
          </button>
          {/* Modem & Network Details Collapsible (Section 1) */}
          <div className="mb-6 p-4 rounded-xl bg-[#1e2233] border border-[#23293a]">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-lg font-bold text-orange-400">
                Modem Details
              </h4>
              <button
                className="text-orange-400 underline text-base font-semibold"
                onClick={() => setOpenModem((v) => !v)}
              >
                {openModem ? "Hide" : "Show"}
              </button>
            </div>
            {openModem && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <table className="w-full text-sm mb-4">
                    <tbody>
                      {modem.modem_details &&
                        Object.entries(modem.modem_details).map(([k, v]) => (
                          <tr key={k}>
                            <td className="text-gray-400 pr-2 py-1 whitespace-nowrap">
                              {k}
                            </td>
                            <td className="text-white py-1 break-all">
                              {v?.toString() || "-"}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
                <div>
                  <table className="w-full text-sm mb-4">
                    <tbody>
                      {modem.net_details &&
                        Object.entries(modem.net_details).map(([k, v]) => (
                          <tr key={k}>
                            <td className="text-gray-400 pr-2 py-1 whitespace-nowrap">
                              {k}
                            </td>
                            <td className="text-white py-1 break-all">
                              {v?.toString() || "-"}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          {/* Server Details (Section 2) */}
          {modem.sourceServer && (
            <div className="mb-6 p-4 rounded-xl bg-[#1e2233] border border-[#23293a]">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-lg font-bold text-orange-400">
                  Server Details
                </h4>
                <button
                  className="text-orange-400 underline text-base font-semibold"
                  onClick={() => setOpenServer((v) => !v)}
                >
                  {openServer ? "Hide" : "Show"}
                </button>
              </div>
              {openServer && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <div className="text-gray-400 text-sm">Name</div>
                    <div className="text-white text-base font-semibold">
                      {modem.sourceServer.name}
                    </div>
                  </div>
                  <div>
                    <div className="text-gray-400 text-sm">URL</div>
                    <div className="text-white text-base font-semibold">
                      {modem.sourceServer.url}
                    </div>
                  </div>
                  <div>
                    <div className="text-gray-400 text-sm">Status</div>
                    <div className="text-white text-base font-semibold">
                      {modem.sourceServer.status}
                    </div>
                  </div>
                  <div>
                    <div className="text-gray-400 text-sm">Last Ping</div>
                    <div className="text-white text-base font-semibold">
                      {modem.sourceServer.lastPing
                        ? new Date(modem.sourceServer.lastPing).toLocaleString()
                        : "-"}
                    </div>
                  </div>
                  <div>
                    <div className="text-gray-400 text-sm">Username</div>
                    <div className="text-white text-base font-semibold">
                      {modem.sourceServer.username}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Proxies (Section 3) */}
          <div className="mb-6 p-4 rounded-xl bg-[#1e2233] border border-[#23293a]">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-lg font-bold text-orange-400">Proxies</h4>
              <button
                className="text-orange-400 underline text-base font-semibold"
                onClick={() => setOpenPorts((v) => !v)}
              >
                {openPorts ? "Hide" : "Show"}
              </button>
            </div>
            {openPorts && (
              <div className="overflow-x-auto">
                {!modem.digitalProducts ||
                modem.digitalProducts.length === 0 ? (
                  <div className="text-gray-400 text-center py-6">
                    No proxies found for this modem.
                  </div>
                ) : (
                  <table className="min-w-full text-base rounded-xl overflow-hidden">
                    <thead>
                      <tr className="bg-[#2d3448]">
                        {/* <th className="px-4 py-3 text-left text-orange-300 font-semibold">Country</th> */}
                        <th className="px-4 py-3 text-left text-orange-300 font-semibold">
                          Region
                        </th>
                        <th className="px-4 py-3 text-left text-orange-300 font-semibold">
                          HTTP
                        </th>
                        <th className="px-4 py-3 text-left text-orange-300 font-semibold">
                          SOCKS5
                        </th>
                        <th className="px-4 py-3 text-left text-orange-300 font-semibold">
                          User
                        </th>
                        <th className="px-4 py-3 text-left text-orange-300 font-semibold">
                          Password
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {modem.digitalProducts.map((port, idx) => (
                        <tr
                          key={port._id}
                          className={
                            idx % 2 === 0 ? "bg-[#23293a]/60" : "bg-[#1e2233]"
                          }
                        >
                          {/* <td className="px-4 py-2 text-white font-mono text-xs">{port.country}</td> */}
                          <td className="px-4 py-2 text-white">
                            {port.region}
                          </td>
                          <td className="px-4 py-2 text-white">
                            {port.portHttp}
                          </td>
                          <td className="px-4 py-2 text-white">
                            {port.portSocks5 ?? "-"}
                          </td>
                          <td className="px-4 py-2 text-white">
                            {port.username}
                          </td>
                          <td className="px-4 py-2 text-white">
                            {port.password}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
