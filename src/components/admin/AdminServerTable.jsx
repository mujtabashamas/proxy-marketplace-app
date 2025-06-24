import React from "react";

function timeAgo(date) {
  if (!date) return "-";
  const now = Date.now();
  const then = new Date(date).getTime();
  const diff = Math.max(0, Math.floor((now - then) / 1000));
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

export default function AdminServerTable({
  servers,
  onEdit,
  onDelete,
  onViewDetails,
  onSettings,
}) {
  // Status color utility
  const statusColor = (status) => {
    switch ((status || "").toLowerCase()) {
      case "pending":
        return "bg-orange-700 text-orange-200";
      case "processing":
        return "bg-yellow-700 text-yellow-200";
      case "completed":
        return "bg-green-700 text-green-200";
      case "failed":
        return "bg-red-700 text-red-200";
      case "online":
        return "bg-green-700 text-green-200";
      case "offline":
        return "bg-red-700 text-red-200";
      default:
        return "bg-gray-700 text-gray-200";
    }
  };

  return (
    <div className="overflow-x-auto rounded-2xl border border-[#23293a] bg-[#1e2233] shadow-lg p-6 my-6">
      <table className="min-w-full divide-y divide-[#23293a] rounded-xl overflow-hidden text-base">
        <thead className="bg-[#23293a]">
          <tr>
            <th className="px-7 py-5 text-left font-semibold text-lg">
              Server Name
            </th>
            <th className="px-7 py-5 text-left font-semibold text-lg">URL</th>
            <th className="px-7 py-5 text-left font-semibold text-lg">
              Status
            </th>
            <th className="px-7 py-5 text-left font-semibold text-lg">
              Last Ping
            </th>
            <th className="px-7 py-5 text-left font-semibold text-lg">
              Online
            </th>
            <th className="px-7 py-5 text-left font-semibold text-lg">
              Modems
            </th>
            <th className="px-7 py-5 text-left font-semibold text-lg">Ports</th>
            <th className="px-7 py-5 text-left font-semibold text-lg">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {servers?.length === 0 && (
            <tr>
              <td
                colSpan={7}
                className="px-7 py-12 text-center text-gray-400 text-xl"
              >
                No servers found.
              </td>
            </tr>
          )}
          {servers?.map((server, idx) => (
            <tr
              key={server._id}
              className={`transition-colors ${
                idx % 2 === 0 ? "bg-[#23293a]/40" : "bg-[#1e2233]"
              } hover:bg-[#23293a]/70`}
            >
              <td className="px-7 py-4 whitespace-nowrap align-middle text-base">
                {server.name}
              </td>
              <td className="px-7 py-4 whitespace-nowrap align-middle text-base">
                {server.url}
              </td>
              <td className="px-7 py-4 whitespace-nowrap align-middle text-base">
                <span
                  className={`px-2 py-1 rounded text-sm font-bold ${statusColor(
                    server.status
                  )}`}
                >
                  {server.status}
                </span>
              </td>
              <td className="px-7 py-4 whitespace-nowrap align-middle text-base">
                {timeAgo(server.lastPing)}
              </td>
              <td className="px-7 py-4 whitespace-nowrap align-middle text-base">
                <div className="flex items-center">
                  <div
                    className={`h-3 w-3 rounded-full ${
                      server.isOnline ? "bg-green-500" : "bg-red-500"
                    } mr-2`}
                  ></div>
                  {server.isOnline ? "Online" : "Offline"}
                </div>
              </td>
              <td className="px-7 py-4 whitespace-nowrap align-middle text-base">
                <span className="text-white font-bold">
                  {typeof server.modemCount === "number"
                    ? server.modemCount
                    : server.modems?.length || 0}
                </span>
                <a
                  href={`/admin/modems?serverId=${server._id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ml-2 text-orange-400 font-semibold underline cursor-pointer"
                  title="Open Modems"
                >
                  Open
                </a>
              </td>
              <td className="px-7 py-4 whitespace-nowrap align-middle text-base">
                <span className="text-white font-bold">
                  {typeof server.digitalProductCount === "number"
                    ? server.digitalProductCount
                    : server.digitalProducts?.length || 0}
                </span>
                <a
                  href={`/admin/ports?serverId=${server._id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ml-2 text-orange-400 font-semibold underline cursor-pointer"
                  title="Open Ports"
                >
                  Open
                </a>
              </td>
              <td className="px-7 py-4 whitespace-nowrap align-middle text-base">
                <div className="flex gap-2 justify-center">
                  <button
                    onClick={() => onViewDetails && onViewDetails(server)}
                    className="bg-gray-700 hover:bg-gray-800 text-white px-3 py-2 rounded-md text-sm font-semibold transition shadow-sm focus:outline-none focus:ring-2 focus:ring-gray-400 cursor-pointer"
                  >
                    View
                  </button>
                  <button
                    onClick={() => onEdit(server)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-md text-sm font-semibold transition shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400 cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => onSettings(server)}
                    className="bg-gray-700 hover:bg-gray-800 text-white px-3 py-2 rounded-md text-sm font-semibold transition shadow-sm focus:outline-none focus:ring-2 focus:ring-gray-400 cursor-pointer"
                  >
                    Settings
                  </button>
                  <button
                    onClick={() => onDelete(server)}
                    className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-md text-sm font-semibold transition shadow-sm focus:outline-none focus:ring-2 focus:ring-red-400 cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
