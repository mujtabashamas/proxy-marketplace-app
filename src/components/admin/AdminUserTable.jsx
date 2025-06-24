import React from "react";
import { useRouter } from "next/navigation";

export default function AdminUserTable({
  users,
  onEdit,
  onDelete,
  onUpdateBalance,
}) {
  const router = useRouter();

  const handleOpenPorts = (userId) => {
    router.push(`/admin/ports?userId=${userId}`);
  };

  return (
    <div className="overflow-x-auto rounded-2xl border border-[#23293a] bg-[#1e2233] shadow-lg p-6 my-6">
      <table className="min-w-full divide-y divide-[#23293a] rounded-xl overflow-hidden text-sm">
        <thead className="bg-[#23293a]">
          <tr>
            <th className="px-6 py-4 text-left font-semibold text-base">
              User ID
            </th>
            <th className="px-6 py-4 text-left font-semibold text-base">
              Name
            </th>
            <th className="px-6 py-4 text-left font-semibold text-base">
              Email
            </th>
            <th className="px-6 py-4 text-left font-semibold text-base">
              Role
            </th>
            <th className="px-6 py-4 text-left font-semibold text-base">
              Subscribed
            </th>
            <th className="px-6 py-4 text-left font-semibold text-base">
              Balance
            </th>
            <th className="px-6 py-4 text-left font-semibold text-base">
              Assigned Ports
            </th>
            <th className="px-6 py-4 text-left font-semibold text-base">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {users?.length === 0 && (
            <tr>
              <td
                colSpan={7}
                className="px-6 py-8 text-center text-gray-400 text-lg"
              >
                No users found.
              </td>
            </tr>
          )}
          {users?.map((u, idx) => (
            <tr
              key={u._id}
              className={`transition-colors ${idx % 2 === 0 ? "bg-[#23293a]/40" : "bg-[#1e2233]"
                } hover:bg-[#23293a]/70`}
            >
              <td className="px-6 py-3 whitespace-nowrap align-middle">
                {u._id}
              </td>
              <td className="px-6 py-3 whitespace-nowrap align-middle">
                {u.fullName || "--"}
              </td>
              <td className="px-6 py-3 whitespace-nowrap align-middle">
                {u.email}
              </td>
              <td className="px-6 py-3 whitespace-nowrap align-middle">
                {u.isAdmin ? "Admin" : "User"}
              </td>

              <td className="px-6 py-3 whitespace-nowrap align-middle">
                {u.isSubscribed ? "Yes" : "No"}
              </td>
              <td className="px-6 py-3 whitespace-nowrap align-middle">
                {u.balance ? `${Math.round(Number(u.balance))} USD` : "0 USD"}
              </td>

              <td className="px-7 py-4 whitespace-nowrap align-middle text-base">
                <span className="text-white font-bold">
                  {typeof u.digitalProductCount === "number"
                    ? u.digitalProductCount
                    : u.digitalProducts?.length || 0}
                </span>
                <a
                  href={`/admin/ports?userId=${u._id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ml-2 text-orange-400 font-semibold underline cursor-pointer"
                  title="Open Ports"
                >
                  Open
                </a>
              </td>

              <td className="px-6 py-3 whitespace-nowrap align-middle">
                <div className="flex gap-2 flex-wrap justify-center">
                  <button
                    onClick={() => {
                      onEdit(u);
                    }}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-md text-xs font-semibold transition shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => onDelete(u)}
                    className="bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded-md text-xs font-semibold transition shadow-sm focus:outline-none focus:ring-2 focus:ring-red-400"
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
