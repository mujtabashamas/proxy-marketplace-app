import React from "react";

export default function AdminUserTable({ users, onEdit, onDelete }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-[#23293a] bg-[#1e2233] shadow-lg p-6 my-6">
      <table className="min-w-full divide-y divide-[#23293a] rounded-xl overflow-hidden text-sm">
        <thead className="bg-[#23293a]">
          <tr>
            <th className="px-6 py-4 text-left font-semibold text-base">User ID</th>
            <th className="px-6 py-4 text-left font-semibold text-base">Name</th>
            <th className="px-6 py-4 text-left font-semibold text-base">Email</th>
            <th className="px-6 py-4 text-left font-semibold text-base">Role</th>
            <th className="px-6 py-4 text-left font-semibold text-base">Subscribed</th>
            <th className="px-6 py-4 text-left font-semibold text-base">Subscription Expiry</th>
            <th className="px-6 py-4 text-left font-semibold text-base">Actions</th>
          </tr>
        </thead>
        <tbody>
          {users?.length === 0 && (
            <tr>
              <td colSpan={7} className="px-6 py-8 text-center text-gray-400 text-lg">
                No users found.
              </td>
            </tr>
          )}
          {users?.map((u, idx) => (
            <tr
              key={u._id}
              className={`transition-colors ${idx % 2 === 0 ? 'bg-[#23293a]/40' : 'bg-[#1e2233]'} hover:bg-[#23293a]/70`}
            >
              <td className="px-6 py-3 whitespace-nowrap align-middle">{u._id}</td>
              <td className="px-6 py-3 whitespace-nowrap align-middle">{u.fullName || '--'}</td>
              <td className="px-6 py-3 whitespace-nowrap align-middle">{u.email}</td>
              <td className="px-6 py-3 whitespace-nowrap align-middle">{u.role || 'user'}</td>
              <td className="px-6 py-3 whitespace-nowrap align-middle">{u.isSubscribed ? 'Yes' : 'No'}</td>
              <td className="px-6 py-3 whitespace-nowrap align-middle">{u.subscriptionExpiryDate ? new Date(u.subscriptionExpiryDate).toLocaleDateString() : '--'}</td>
              <td className="px-6 py-3 whitespace-nowrap align-middle">
                <div className="flex gap-3 justify-center">
                  <button
                    onClick={() => onEdit(u)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-xs font-semibold transition shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => onDelete(u)}
                    className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-xs font-semibold transition shadow-sm focus:outline-none focus:ring-2 focus:ring-red-400"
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
