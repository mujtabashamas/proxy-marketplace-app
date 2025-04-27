import React from "react";
import Link from "next/link";

export default function AdminTransferTable({ transfers }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-[#23293a] bg-[#1e2233]">
      <table className="min-w-full divide-y divide-[#23293a]">
        <thead className="bg-[#23293a]">
          <tr>
            <th className="px-4 py-3 text-left">Transfer ID</th>
            <th className="px-4 py-3 text-left">Date</th>
            <th className="px-4 py-3 text-left">User</th>
            <th className="px-4 py-3 text-left">Status</th>
            <th className="px-4 py-3 text-left">Amount</th>
            <th className="px-4 py-3 text-left">Currency</th>
            <th className="px-4 py-3 text-left">Network</th>
            <th className="px-4 py-3 text-left">Link</th>
          </tr>
        </thead>
        <tbody>
          {transfers?.length === 0 && (
            <tr>
              <td colSpan={8} className="px-4 py-6 text-center text-gray-400">
                No transfers found.
              </td>
            </tr>
          )}
          {transfers?.map((t) => (
            <tr key={t._id} className="hover:bg-[#23293a]/70 transition-colors">
              <td className="px-4 py-2 whitespace-nowrap">{t.result?.payment_id || '--'}</td>
              <td className="px-4 py-2 whitespace-nowrap">{new Date(t.createdAt).toLocaleString()}</td>
              <td className="px-4 py-2 whitespace-nowrap">{t.userId?.email || t.userId || '--'}</td>
              <td className="px-4 py-2 whitespace-nowrap">
                <span className={`px-2 py-1 rounded text-xs font-bold ${t.status === 'finished' ? 'bg-green-700 text-green-200' : t.status === 'waiting' ? 'bg-yellow-700 text-yellow-200' : 'bg-red-700 text-red-200'}`}>{t.status}</span>
              </td>
              <td className="px-4 py-2 whitespace-nowrap">{t.amount}</td>
              <td className="px-4 py-2 whitespace-nowrap">{t.currency?.toUpperCase() || '--'}</td>
              <td className="px-4 py-2 whitespace-nowrap">{t.result?.network || '--'}</td>
              <td className="px-4 py-2 whitespace-nowrap">
                {t.result?.invoice_id && t.result?.payment_id ? (
                  <Link 
                    href={`https://nowpayments.io/payment?iid=${t.result.invoice_id}&paymentId=${t.result.payment_id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View
                  </Link>
                ) : '--'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
