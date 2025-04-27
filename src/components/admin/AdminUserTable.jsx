import React from "react";

export default function AdminUserTable({ users, onEdit, onDelete }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-[#23293a] bg-[#1e2233]">
      <table className="min-w-full divide-y divide-[#23293a]">
        <thead className="bg-[#23293a]">
          <tr>
            <th className="px-4 py-3 text-left">User ID</th>
            <th className="px-4 py-3 text-left">Name</th>
            <th className="px-4 py-3 text-left">Email</th>
            <th className="px-4 py-3 text-left">Role</th>
            <th className="px-4 py-3 text-left">Subscribed</th>
            <th className="px-4 py-3 text-left">Subscription Expiry</th>
            <th className="px-4 py-3 text-left">Actions</th>
          </tr>
        </thead>
        <tbody>
          {users?.length === 0 && (
            <tr>
              <td colSpan={7} className="px-4 py-6 text-center text-gray-400">
                No users found.
              </td>
            </tr>
          )}
          {users?.map((u) => (
            <tr key={u._id} className="hover:bg-[#23293a]/70 transition-colors">
              <td className="px-4 py-2 whitespace-nowrap">{u._id}</td>
              <td className="px-4 py-2 whitespace-nowrap">{u.fullName || '--'}</td>
              <td className="px-4 py-2 whitespace-nowrap">{u.email}</td>
              <td className="px-4 py-2 whitespace-nowrap">{u.role || 'user'}</td>
              <td className="px-4 py-2 whitespace-nowrap">{u.isSubscribed ? 'Yes' : 'No'}</td>
              <td className="px-4 py-2 whitespace-nowrap">{u.subscriptionExpiryDate ? new Date(u.subscriptionExpiryDate).toLocaleDateString() : '--'}</td>
              <td className="px-4 py-2 whitespace-nowrap flex gap-2">
                <button onClick={() => onEdit(u)} className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-md text-xs font-semibold transition">Edit</button>
                <button onClick={() => onDelete(u)} className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded-md text-xs font-semibold transition">Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
