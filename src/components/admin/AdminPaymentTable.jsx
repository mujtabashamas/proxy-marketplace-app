import React from "react";
import Link from "next/link";

export default function AdminPaymentTable({ payments }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-[#23293a] bg-[#1e2233] shadow-lg p-6 my-6">
      <table className="min-w-full divide-y divide-[#23293a] rounded-xl overflow-hidden text-base">
        <thead className="bg-[#23293a]">
          <tr>
            <th className="px-7 py-5 text-left font-semibold text-lg">
              Payment ID
            </th>
            <th className="px-7 py-5 text-left font-semibold text-lg">Date</th>
            <th className="px-7 py-5 text-left font-semibold text-lg">User</th>
            <th className="px-7 py-5 text-left font-semibold text-lg">
              Status
            </th>
            <th className="px-7 py-5 text-left font-semibold text-lg">
              Pay Amount
            </th>
            <th className="px-7 py-5 text-left font-semibold text-lg">
              Amount Received
            </th>
            <th className="px-7 py-5 text-left font-semibold text-lg">
              Amount Paid (+Fees)
            </th>
            <th className="px-7 py-5 text-left font-semibold text-lg">
              Currency
            </th>
            {/* <th className="px-7 py-5 text-left font-semibold text-lg">Link</th> */}
          </tr>
        </thead>
        <tbody>
          {payments?.length === 0 && (
            <tr>
              <td
                colSpan={9}
                className="px-7 py-12 text-center text-gray-400 text-xl"
              >
                No payments found.
              </td>
            </tr>
          )}
          {payments?.map((p, idx) => (
            <tr
              key={p._id}
              className={`transition-colors ${
                idx % 2 === 0 ? "bg-[#23293a]/40" : "bg-[#1e2233]"
              } hover:bg-[#23293a]/70`}
            >
              <td className="px-7 py-4 whitespace-nowrap align-middle text-base">
                {p.result.payment_id || "--"}
              </td>
              <td className="px-7 py-4 whitespace-nowrap align-middle text-base">
                {new Date(p.createdAt).toLocaleString()}
              </td>
              <td className="px-7 py-4 whitespace-nowrap align-middle text-base">
                {p.userId?.fullName || p.userId || "--"}
              </td>
              <td className="px-7 py-4 whitespace-nowrap align-middle text-base">
                <span
                  className={`px-2 py-1 rounded text-sm font-bold ${
                    p.status === "finished"
                      ? "bg-green-700 text-green-200"
                      : p.status === "pending"
                      ? "bg-yellow-700 text-yellow-200"
                      : "bg-red-700 text-red-200"
                  }`}
                >
                  {p.status}
                </span>
              </td>
              <td className="px-7 py-4 whitespace-nowrap align-middle text-base">
                {p.result.price_amount
                  ? Number(p.result.price_amount).toFixed(0)
                  : "--"}
              </td>
              <td className="px-7 py-4 whitespace-nowrap align-middle text-base">
                {p.result.outcome_amount
                  ? Number(p.result.outcome_amount).toFixed(0)
                  : "--"}
              </td>
              <td className="px-7 py-4 whitespace-nowrap align-middle text-base">
                {p.result.actually_paid
                  ? Number(p.result.actually_paid).toFixed(0)
                  : "--"}
              </td>
              <td className="px-7 py-4 whitespace-nowrap align-middle text-base">
                {p.result.pay_currency?.toUpperCase() || "--"}
              </td>
              {/* <td className="px-7 py-4 whitespace-nowrap align-middle text-base">
                <Link
                  href={`https://nowpayments.io/payment?iid=${p.result.invoice_id}&paymentId=${p.result.payment_id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-400 hover:underline font-semibold text-base px-4 py-2 rounded transition focus:outline-none focus:ring-2 focus:ring-blue-400"
                >
                  View
                </Link>
              </td> */}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
