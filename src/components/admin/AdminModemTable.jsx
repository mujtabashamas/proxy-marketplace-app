import React from "react";

import { useState } from "react";

export default function AdminModemTable({
  modems,
  onViewDetails,
  onDelete,
  onReboot,
  onAchieve,
  onResetByUsb,
  setSelectedModems,
  selectedModems,
  isArchived = false,
  loading = false,
}) {
  const [resettingModem, setResettingModem] = useState(null);

  const handleResetByUsb = async (modem) => {
    setResettingModem(modem._id);
    try {
      await onResetByUsb(modem);
    } finally {
      setResettingModem(null);
    }
  };
  return (
    <div className="overflow-x-auto rounded-2xl border border-[#23293a] bg-[#1e2233] shadow-lg p-6 my-6">
      <table className="min-w-full divide-y divide-[#23293a] rounded-xl overflow-hidden text-base">
        <thead className="bg-[#23293a]">
          <tr>
            <th className="px-7 py-5 text-left font-semibold text-lg">
              <input
                type="checkbox"
                checked={
                  selectedModems.length ===
                  modems.filter((m) => !m.digitalProducts.some((p) => p.userId))
                    .length
                }
                onChange={(e) =>
                  setSelectedModems(
                    e.target.checked
                      ? modems
                          .filter(
                            (m) => !m.digitalProducts.some((p) => p.userId)
                          )
                          .map((m) => m._id)
                      : []
                  )
                }
              />
            </th>
            <th className="px-7 py-5 text-left font-semibold text-lg">IMEI</th>
            <th className="px-7 py-5 text-left font-semibold text-lg">Nick</th>
            <th className="px-7 py-5 text-left font-semibold text-lg">Model</th>
            <th className="px-7 py-5 text-left font-semibold text-lg">
              Online
            </th>
            <th className="px-7 py-5 text-left font-semibold text-lg">Ports</th>
            <th className="px-7 py-5 text-left font-semibold text-lg">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {modems?.length === 0 && (
            <tr>
              <td
                colSpan={6}
                className="px-7 py-12 text-center text-gray-400 text-xl"
              >
                {isArchived
                  ? "No archived modems found."
                  : "No active modems found."}
              </td>
            </tr>
          )}
          {modems?.map((modem, idx) => (
            <tr
              key={modem._id}
              className={`transition-colors ${
                idx % 2 === 0 ? "bg-[#23293a]/40" : "bg-[#1e2233]"
              } hover:bg-[#23293a]/70`}
            >
              <td className="px-7 py-4 whitespace-nowrap align-middle text-base">
                <input
                  type="checkbox"
                  checked={
                    selectedModems.includes(modem._id) &&
                    !modem.digitalProducts.some((product) => product.userId)
                  }
                  disabled={modem.digitalProducts.some((product) => {
                    if (product.userId) {
                      return true;
                    }
                    return false;
                  })}
                  onChange={() =>
                    setSelectedModems((prev) =>
                      prev.includes(modem._id) &&
                      !modem.digitalProducts.some((product) => product.userId)
                        ? prev.filter((id) => id !== modem._id)
                        : [...prev, modem._id]
                    )
                  }
                />
              </td>
              <td className="px-7 py-4 whitespace-nowrap align-middle text-base">
                {modem.imei}
              </td>
              <td className="px-7 py-4 whitespace-nowrap align-middle text-base">
                {modem.nick}
              </td>
              <td className="px-7 py-4 whitespace-nowrap align-middle text-base">
                {modem.modem_details?.MODEL_SHOWN ||
                  modem.modem_details?.MODEL ||
                  "-"}
              </td>
              <td className="px-7 py-4 whitespace-nowrap align-middle text-base">
                <div className="flex items-center">
                  <div
                    className={`h-3 w-3 rounded-full ${
                      modem.isOnline ? "bg-green-500" : "bg-red-500"
                    } mr-2`}
                  ></div>
                  {modem.isOnline ? "Online" : "Offline"}
                </div>
              </td>
              <td className="px-7 py-4 whitespace-nowrap align-middle text-base">
                <span className="text-white font-bold">
                  {modem.digitalProducts?.length || 0}
                </span>
                <a
                  href={`/admin/ports?modemId=${modem._id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ml-2 text-orange-400 font-semibold underline cursor-pointer"
                  title="Open Proxies"
                >
                  Open
                </a>
              </td>
              <td className="px-7 py-4 whitespace-nowrap align-middle text-base">
                <div className="flex gap-2 justify-center">
                  <button
                    onClick={() => onViewDetails && onViewDetails(modem)}
                    className="bg-gray-700 hover:bg-gray-800 text-white px-3 py-2 rounded-md text-sm font-semibold transition shadow-sm focus:outline-none focus:ring-2 focus:ring-gray-400 cursor-pointer"
                  >
                    View
                  </button>
                  <button
                    className="bg-yellow-600 text-white px-3 py-2 rounded-md text-sm font-semibold transition shadow-sm focus:outline-none focus:ring-2 focus:ring-gray-400 cursor-pointer hover:bg-yellow-700"
                    title="Reboot (coming soon)"
                    onClick={() => onReboot(modem)}
                  >
                    Reboot
                  </button>
                  {/* <button
                    disabled
                    className="bg-blue-600 text-white px-3 py-2 rounded-md text-sm font-semibold opacity-50 cursor-not-allowed"
                    title="Settings (coming soon)"
                  >
                    Settings
                  </button> */}
                  <button
                    onClick={() => handleResetByUsb(modem)}
                    disabled={resettingModem === modem._id}
                    className={`bg-green-600 text-white ${
                      resettingModem === modem._id
                        ? "opacity-50 cursor-not-allowed"
                        : ""
                    } px-3 py-2 rounded-md text-sm font-semibold transition shadow-sm focus:outline-none focus:ring-2 focus:ring-gray-400 cursor-pointer hover:bg-green-700 flex items-center justify-center gap-2 min-w-[80px]`}
                    title="Reset by USB"
                  >
                    {resettingModem === modem._id ? (
                      <>
                        <svg
                          className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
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
                      "Reset"
                    )}
                  </button>
                  <button
                    onClick={() => onAchieve(modem)}
                    className={`${
                      isArchived
                        ? "bg-blue-600 hover:bg-blue-700"
                        : "bg-red-600 hover:bg-red-700"
                    } text-white px-3 py-2 rounded-md text-sm font-semibold transition shadow-sm focus:outline-none focus:ring-2 focus:ring-red-400 cursor-pointer ${
                      modem.digitalProducts.some((product) => {
                        if (product.userId) {
                          return true;
                        }
                        return false;
                      })
                        ? "opacity-50 cursor-not-allowed"
                        : ""
                    }`}
                    title={isArchived ? "Unarchive" : "Archive"}
                    disabled={modem.digitalProducts.some((product) => {
                      if (product.userId) {
                        return true;
                      }
                      return false;
                    })}
                  >
                    {isArchived ? "Unarchive" : "Archive"}
                  </button>
                  {/* <button
                    onClick={() => onDelete(modem)}
                    className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-md text-sm font-semibold transition shadow-sm focus:outline-none focus:ring-2 focus:ring-red-400 cursor-pointer"
                  >
                    Delete
                  </button> */}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
