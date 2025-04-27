import React from "react";
import Link from "next/link";

export default function AdminPaymentTable({ payments }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-[#23293a] bg-[#1e2233]">
      <table className="min-w-full divide-y divide-[#23293a]">
        <thead className="bg-[#23293a]">
          <tr>
            <th className="px-4 py-3 text-left">Payment ID</th>
            <th className="px-4 py-3 text-left">Date</th>
            <th className="px-4 py-3 text-left">User</th>
            <th className="px-4 py-3 text-left">Status</th>
            <th className="px-4 py-3 text-left">Pay Amount</th>
            <th className="px-4 py-3 text-left">Amount To Receive</th>
            <th className="px-4 py-3 text-left">Amount Paid</th>
            <th className="px-4 py-3 text-left">Currency</th>
            <th className="px-4 py-3 text-left">Link</th>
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
              <td className="px-4 py-2 whitespace-nowrap">{p.result.payment_id || '--'}</td>
              <td className="px-4 py-2 whitespace-nowrap">{new Date(p.createdAt).toLocaleString()}</td>
              <td className="px-4 py-2 whitespace-nowrap">{p.userId?.email || p.userId || '--'}</td>
              <td className="px-4 py-2 whitespace-nowrap">
                <span className={`px-2 py-1 rounded text-xs font-bold ${p.status === 'finished' ? 'bg-green-700 text-green-200' : p.status === 'pending' ? 'bg-yellow-700 text-yellow-200' : 'bg-red-700 text-red-200'}`}>{p.status}</span>
              </td>
              <td className="px-4 py-2 whitespace-nowrap">{p.result.price_amount}</td>
              <td className="px-4 py-2 whitespace-nowrap">{p.result.amount_received}</td>
              <td className="px-4 py-2 whitespace-nowrap">{p.result.actually_paid}</td> 
              <td className="px-4 py-2 whitespace-nowrap">{p.result.price_currency?.toUpperCase() || '--'}</td>
              <td className="px-4 py-2 whitespace-nowrap">
                <Link 
                  href={`https://nowpayments.io/payment?iid=${p.result.invoice_id}&paymentId=${p.result.payment_id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
