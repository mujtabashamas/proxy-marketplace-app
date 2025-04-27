import React from "react";

export default function AdminPaymentTable({ payments }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-[#23293a] bg-[#1e2233]">
      <table className="min-w-full divide-y divide-[#23293a]">
        <thead className="bg-[#23293a]">
          <tr>
            <th className="px-4 py-3 text-left">Date</th>
            <th className="px-4 py-3 text-left">User</th>
            <th className="px-4 py-3 text-left">Status</th>
            <th className="px-4 py-3 text-left">Amount</th>
            <th className="px-4 py-3 text-left">Currency</th>
            <th className="px-4 py-3 text-left">Order ID</th>
            <th className="px-4 py-3 text-left">Actions</th>
          </tr>
        </thead>
        <tbody>
          {payments?.length === 0 && (
            <tr>
              <td colSpan={7} className="px-4 py-6 text-center text-gray-400">
                No payments found.
              </td>
            </tr>
          )}
          {payments?.map((p) => (
            <tr key={p._id} className="hover:bg-[#23293a]/70 transition-colors">
              <td className="px-4 py-2 whitespace-nowrap">{new Date(p.createdAt).toLocaleString()}</td>
              <td className="px-4 py-2 whitespace-nowrap">{p.userId?.email || p.userId || '--'}</td>
              <td className="px-4 py-2 whitespace-nowrap">
                <span className={`px-2 py-1 rounded text-xs font-bold ${p.status === 'finished' ? 'bg-green-700 text-green-200' : p.status === 'pending' ? 'bg-yellow-700 text-yellow-200' : 'bg-red-700 text-red-200'}`}>{p.status}</span>
              </td>
              <td className="px-4 py-2 whitespace-nowrap">{p.amount}</td>
              <td className="px-4 py-2 whitespace-nowrap">{p.currency?.toUpperCase() || '--'}</td>
              <td className="px-4 py-2 whitespace-nowrap">{p.orderId || '--'}</td>
              <td className="px-4 py-2 whitespace-nowrap">
                {/* Placeholder for actions, e.g. view, refund */}
                <button className="text-[#ff7043] hover:underline text-xs">View</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
