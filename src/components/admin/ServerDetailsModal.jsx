import React, { useState } from "react";

export default function ServerDetailsModal({ server, open, onClose }) {
  const [openModem, setOpenModem] = useState(null);
  if (!server) return null;
  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 overflow-y-auto ${
        open ? "" : "hidden"
      }`}
    >
      <div className="bg-[#23293a] rounded-2xl p-8 w-full max-w-2xl shadow-2xl relative max-h-[90vh] overflow-y-auto">
        <button
          className="absolute top-4 right-4 text-gray-400 hover:text-white"
          onClick={onClose}
        >
          &times;
        </button>
        <h2 className="text-2xl font-bold text-white mb-4 overflow-y-auto">
          Server Details
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            <div className="text-gray-400 text-sm">Name</div>
            <div className="text-white text-lg font-semibold">
              {server.name}
            </div>
          </div>
          <div>
            <div className="text-gray-400 text-sm">URL</div>
            <div className="text-white text-lg font-semibold break-all">
              {server.url}
            </div>
          </div>
          <div>
            <div className="text-gray-400 text-sm">Status</div>
            <div className="text-white text-lg font-semibold">
              {server.status}
            </div>
          </div>
          <div>
            <div className="text-gray-400 text-sm">Last Ping</div>
            <div className="text-white text-lg font-semibold">
              {new Date(server.lastPing).toLocaleString()}
            </div>
          </div>
          <div>
            <div className="text-gray-400 text-sm">Username</div>
            <div className="text-white text-lg font-semibold">
              {server.username}
            </div>
          </div>
          <div>
            <div className="text-gray-400 text-sm">Password</div>
            <div className="text-white text-lg font-semibold">
              {server.password}
            </div>
          </div>
        </div>
        <h3 className="text-xl font-bold text-white mb-2">Modems</h3>
        <div className="overflow-x-auto rounded-xl border border-[#23293a] bg-[#1e2233] mb-4">
          <table className="min-w-full text-base">
            <thead>
              <tr className="bg-[#23293a]">
                <th className="px-4 py-2 text-left text-gray-300">IMEI</th>
                <th className="px-4 py-2 text-left text-gray-300">Nick</th>
                <th className="px-4 py-2 text-left text-gray-300">Model</th>
                <th className="px-4 py-2 text-left text-gray-300">Actions</th>
              </tr>
            </thead>
            <tbody>
              {(server.modems || []).map((modem, idx) => (
                <React.Fragment key={modem._id}>
                  <tr className="border-b border-[#23293a]">
                    <td className="px-4 py-2 text-white">{modem.imei}</td>
                    <td className="px-4 py-2 text-white">{modem.nick}</td>
                    <td className="px-4 py-2 text-white">
                      {modem.modem_details?.MODEL_SHOWN ||
                        modem.modem_details?.MODEL ||
                        "-"}
                    </td>
                    <td className="px-4 py-2">
                      <button
                        className="text-blue-400 underline text-sm"
                        onClick={() =>
                          setOpenModem(openModem === idx ? null : idx)
                        }
                      >
                        {openModem === idx ? "Hide Ports" : "Show Ports"}
                      </button>
                    </td>
                  </tr>
                  {openModem === idx && (
                    <tr className="bg-[#23293a]/70">
                      <td colSpan={4} className="p-4">
                        <div className="text-white font-semibold mb-2">
                          Ports
                        </div>
                        <div className="overflow-x-auto">
                          <table className="min-w-full text-sm">
                            <thead>
                              <tr>
                                {/* <th className="px-2 py-1 text-left text-gray-300">Country</th> */}
                                <th className="px-2 py-1 text-left text-gray-300">
                                  Region
                                </th>
                                <th className="px-2 py-1 text-left text-gray-300">
                                  IP
                                </th>
                                <th className="px-2 py-1 text-left text-gray-300">
                                  HTTP
                                </th>
                                <th className="px-2 py-1 text-left text-gray-300">
                                  SOCKS5
                                </th>
                                <th className="px-2 py-1 text-left text-gray-300">
                                  User
                                </th>
                                <th className="px-2 py-1 text-left text-gray-300">
                                  Password
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              {(server.digitalProducts || [])
                                .filter((p) => p.modemId === modem._id)
                                .map((port) => (
                                  <tr key={port._id}>
                                    {/* <td className="px-2 py-1 text-white">{port.country}</td> */}
                                    <td className="px-2 py-1 text-white">
                                      {port.region}
                                    </td>
                                    <td className="px-2 py-1 text-white">
                                      {port.ipAddress}
                                    </td>
                                    <td className="px-2 py-1 text-white">
                                      {port.portHttp}
                                    </td>
                                    <td className="px-2 py-1 text-white">
                                      {port.portSocks5 ?? "-"}
                                    </td>
                                    <td className="px-2 py-1 text-white">
                                      {port.username}
                                    </td>
                                    <td className="px-2 py-1 text-white">
                                      {port.password}
                                    </td>
                                  </tr>
                                ))}
                            </tbody>
                          </table>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
