"use client";
import React, { useState, useEffect } from "react";
import Sidebar from "@/components/dashboard/sidebar";
import { useAuth } from "@/context/AuthContext";
import {
  getSubscriptionStatus,
  createPayment,
  getDeposits,
  updatePaymentStatus,
} from "@/lib/api-clients/billing";
import { toast } from "sonner";
import Loader from "@/components/loader";

export default function BillingPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [status, setStatus] = useState(null);
  const [statusType, setStatusType] = useState(null);
  const [refreshStatus, setRefreshStatus] = useState(false);
  const [deposits, setDeposits] = useState([]);
  const [showDepositModal, setShowDepositModal] = useState(false);
  const [depositAmount, setDepositAmount] = useState("");

  // Format time helper function
  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  // Preset deposit amounts
  const presetAmounts = [15, 20, 25, 30];

  // --- Timer state for payment expiry ---
  const [remaining, setRemaining] = useState(0);

  // Update timer when payment section active
  useEffect(() => {
    if (statusType !== "payment" || !status?.expiration_estimate_date) {
      setRemaining(0);
      return;
    }
    const expiry = new Date(status.expiration_estimate_date);
    function calcRemaining() {
      return Math.max(0, Math.floor((expiry - new Date()) / 1000));
    }
    setRemaining(calcRemaining());
    const interval = setInterval(() => {
      setRemaining(calcRemaining());
    }, 1000);
    return () => clearInterval(interval);
  }, [statusType, status?.expiration_estimate_date]);

  // When timer goes to 0, call status once again
  useEffect(() => {
    if (remaining !== 0) return;
    if (statusType === "payment" && status?.expiration_estimate_date) {
      setRefreshStatus((prev) => !prev);
    }
  }, [remaining]);

  // Fetch deposits and status
  useEffect(() => {
    async function fetchData() {
      setError(null);
      try {
        // Fetch deposits
        const depositsResult = await getDeposits();
        if (depositsResult?.data) {
          setDeposits(depositsResult.data);
        }

        // Fetch status
        const statusResult = await getSubscriptionStatus();
        if (statusResult?.data) {
          if (statusResult?.data?.type === "payment") {
            setStatusType(statusResult?.data?.type || null);
            setStatus(statusResult?.data?.result || null);
          } else if (statusResult?.data?.type === "payment-completed") {
            toast.success("Payment completed successfully!");
            setRefreshStatus((prev) => !prev);
          }
        }
      } catch (err) {
        setError("Could not fetch data.");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [refreshStatus]);

  // Check for expired payments
  useEffect(() => {
    const checkExpiredPayments = () => {
      deposits.forEach(async (deposit) => {
        if (
          deposit.status === "waiting" &&
          deposit.result?.expiration_estimate_date
        ) {
          const expiryDate = new Date(deposit.result.expiration_estimate_date);
          if (new Date() > expiryDate) {
            await updatePaymentStatus(deposit._id, "expired");
            setRefreshStatus((prev) => !prev);
          }
        }
      });
    };

    const interval = setInterval(checkExpiredPayments, 60000); // Check every minute
    return () => clearInterval(interval);
  }, [deposits]);

  const handleDeposit = async () => {
    if (
      !depositAmount ||
      isNaN(depositAmount) ||
      parseFloat(depositAmount) < 11
    ) {
      toast.error("Minimum deposit amount is $11");
      return;
    }

    setLoading(true);
    try {
      const res = await createPayment(parseFloat(depositAmount));
      if (res?.error) {
        toast.error(res.error);
        return;
      }
      setShowDepositModal(false);
      setDepositAmount("");
      setRefreshStatus((prev) => !prev);
    } catch (err) {
      setError(err.message || "Could not process deposit.");
    } finally {
      setLoading(false);
    }
  };

  // Show loader
  if (loading) {
    return <Loader />;
  }

  // Payment in progress UI
  if (statusType === "payment") {
    const pay = status;
    return (
      <div className="flex h-screen w-screen bg-gradient-to-br from-[#181d28] to-[#23293a] text-white overflow-hidden">
        <Sidebar />
        <main className="flex-1 flex flex-col min-h-screen px-12 py-10 overflow-y-auto items-center justify-center">
          <div className="bg-[#1e2233] rounded-2xl shadow-xl px-12 py-12 flex flex-col items-center gap-8 border border-[#23293a] max-w-2xl w-full">
            <h2 className="text-2xl font-bold text-[#ff7043] mb-2">
              Payment In Progress
            </h2>
            <p className="text-gray-300 text-center">
              Please send exactly{" "}
              <span className="font-bold text-white">
                {pay.pay_amount} {pay.pay_currency?.toUpperCase()}
              </span>{" "}
              to the address below:
            </p>
            <div className="flex flex-col items-center gap-2">
              <span className="text-white font-mono text-lg break-all">
                {pay.pay_address}
              </span>
              <button
                className="ml-2 px-2 py-1 cursor-pointer rounded bg-[#23293a] text-gray-200 hover:bg-[#353a4d] text-xs border border-[#353a4d] transition-colors duration-150"
                onClick={() => {
                  navigator.clipboard.writeText(pay.pay_address);
                  toast.success("Address copied!");
                }}
              >
                Copy
              </button>
              {/* QR Code */}
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(
                  pay.pay_address
                )}`}
                alt="QR Code"
                className="mt-2 rounded"
              />
            </div>
            <div className="grid grid-cols-2 gap-6 w-full mt-6">
              <div className="bg-[#23293a] rounded-lg px-4 py-3 text-sm text-gray-400 flex flex-col items-center">
                <span className="text-gray-400">Network</span>
                <span className="text-white font-semibold uppercase">
                  {pay.network}
                </span>
              </div>
              <div className="bg-[#23293a] rounded-lg px-4 py-3 text-sm text-gray-400 flex flex-col items-center">
                <span className="text-gray-400">Invoice ID</span>
                <span className="text-white font-mono">
                  {pay.invoice_id || "--"}
                </span>
              </div>
              <div className="bg-[#23293a] rounded-lg px-4 py-3 text-sm text-gray-400 flex flex-col items-center">
                <span className="text-gray-400">Created</span>
                <span className="text-white">
                  {pay.created_at
                    ? new Date(pay.created_at).toLocaleString()
                    : "--"}
                </span>
              </div>
              <div className="bg-[#23293a] rounded-lg px-4 py-3 text-sm text-gray-400 flex flex-col items-center">
                <span className="text-gray-400">Expires</span>
                <span className="font-bold text-2xl text-[#ff7043] tracking-wider font-mono mt-1">
                  {pay.expiration_estimate_date ? formatTime(remaining) : "--"}
                </span>
              </div>
              <div className="bg-[#23293a] rounded-lg px-4 py-3 text-sm text-gray-400 flex flex-col items-center">
                <span className="text-gray-400">Amount Received</span>
                <span className="text-white">
                  {pay.actually_paid
                    ? pay.actually_paid + " " + pay.pay_currency?.toUpperCase()
                    : "--"}
                </span>
              </div>
              <div className="bg-[#23293a] rounded-lg px-4 py-3 text-sm text-gray-400 flex flex-col items-center">
                <span className="text-gray-400">Payment Status</span>
                <span className="text-white capitalize">
                  {pay.status || "--"}
                </span>
              </div>
            </div>
            <div className="text-gray-400 text-xs mt-2 text-center">
              <span>
                After payment, your subscription will activate automatically.
                <br />
                Waiting for blockchain confirmation...
              </span>
            </div>
            {/* New Payment Button */}
            <button
              className="px-2 py-2 rounded-lg bg-[#ff7043] text-white font-semibold hover:bg-[#bf3c1f] transition-colors duration-200"
              onClick={() => {
                setStatusType(null);
                setStatus(null);
              }}
            >
              New Payment
            </button>
          </div>
        </main>
      </div>
    );
  }

  // Main billing page UI
  return (
    <div className="flex h-screen w-screen bg-gradient-to-br from-[#181d28] to-[#23293a] text-white overflow-hidden">
      <Sidebar />
      <main className="flex-1 flex flex-col min-h-screen px-12 py-10 overflow-y-auto">
        <header className="flex items-center justify-between mb-10">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight mb-1">
              Billing & Balance
            </h2>
            <p className="text-gray-400 text-base">
              Manage your balance and payments
            </p>
          </div>
          <button
            onClick={() => setShowDepositModal(true)}
            className="px-4 py-2 bg-[#ff7043] text-white rounded-lg hover:bg-[#bf3c1f] transition-colors duration-200"
          >
            Deposit Funds
          </button>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          <div className="bg-[#1e2233] rounded-2xl p-6 shadow-lg flex flex-col gap-2 border border-[#23293a]">
            <span className="text-[#ff7043] font-bold text-lg">
              Current Balance
            </span>
            <span className="text-3xl font-bold">{user?.balance || 0} USD</span>
            <span className="text-gray-400">Available Funds</span>
          </div>
          <div className="bg-[#1e2233] rounded-2xl p-6 shadow-lg flex flex-col gap-2 border border-[#23293a]">
            <span className="text-[#ff7043] font-bold text-lg">
              Last Payment
            </span>
            <span className="text-3xl font-bold">
              {deposits.length > 0 ? `${deposits[0].amount} USD` : "--"}
            </span>
            <span className="text-gray-400">Amount</span>
          </div>
          <div className="bg-[#1e2233] rounded-2xl p-6 shadow-lg flex flex-col gap-2 border border-[#23293a]">
            <span className="text-[#ff7043] font-bold text-lg">Payments</span>
            <span className="text-3xl font-bold">{deposits.length}</span>
            <span className="text-gray-400">Total Transactions</span>
          </div>
        </section>

        {/* Deposits Table Section */}
        <section className="flex-1 bg-[#181d28]/70 rounded-2xl shadow-xl p-8 border border-[#23293a] min-h-[300px] flex flex-col items-start">
          <div className="w-full overflow-x-auto">
            <table className="min-w-full divide-y divide-[#23293a] text-left">
              <thead>
                <tr>
                  <th className="px-4 py-2 text-xs font-bold text-gray-400 uppercase">
                    Date
                  </th>
                  <th className="px-4 py-2 text-xs font-bold text-gray-400 uppercase">
                    Amount
                  </th>
                  <th className="px-4 py-2 text-xs font-bold text-gray-400 uppercase">
                    Status
                  </th>
                  <th className="px-4 py-2 text-xs font-bold text-gray-400 uppercase">
                    Network
                  </th>
                  <th className="px-4 py-2 text-xs font-bold text-gray-400 uppercase">
                    Expires
                  </th>
                  <th className="px-4 py-2 text-xs font-bold text-gray-400 uppercase">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#23293a]">
                {deposits.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center text-gray-500 py-8">
                      No deposits found.
                    </td>
                  </tr>
                ) : (
                  deposits.map((deposit) => (
                    <tr
                      key={deposit._id}
                      className="hover:bg-[#23293a] transition-colors"
                    >
                      <td className="px-4 py-2 font-mono text-xs whitespace-nowrap">
                        {new Date(deposit.createdAt).toLocaleString()}
                      </td>
                      <td className="px-4 py-2 font-mono text-xs whitespace-nowrap">
                        {deposit.amount} {deposit.currency?.toUpperCase()}
                      </td>
                      <td className="px-4 py-2 font-semibold capitalize whitespace-nowrap">
                        <span
                          className={
                            deposit.status === "finished"
                              ? "text-green-400"
                              : deposit.status === "waiting"
                              ? "text-yellow-400"
                              : deposit.status === "failed" ||
                                deposit.status === "expired"
                              ? "text-red-500"
                              : "text-gray-300"
                          }
                        >
                          {deposit.status}
                        </span>
                      </td>
                      <td className="px-4 py-2 font-mono text-xs whitespace-nowrap">
                        {deposit.result?.network?.toUpperCase() || "--"}
                      </td>
                      <td className="px-4 py-2 font-mono text-xs whitespace-nowrap">
                        {deposit.result?.expiration_estimate_date
                          ? new Date(
                              deposit.result.expiration_estimate_date
                            ).toLocaleString()
                          : "--"}
                      </td>
                      <td className="px-4 py-2">
                        {deposit.status === "waiting" && (
                          <button
                            onClick={() => {
                              setShowDepositModal(false);
                              setStatusType("payment");
                              setStatus(deposit.result);
                            }}
                            className="inline-flex items-center justify-center w-8 h-8 rounded-full hover:bg-[#23293a] transition-colors"
                            title="View payment details"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              fill="none"
                              viewBox="0 0 24 24"
                              strokeWidth={1.5}
                              stroke="currentColor"
                              className="w-5 h-5 text-[#ff7043]"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z"
                              />
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"
                              />
                            </svg>
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Deposit Modal */}
        {showDepositModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-[#1e2233] rounded-2xl p-8 max-w-md w-full mx-4">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-2xl font-bold">Deposit Funds</h3>
                <button
                  onClick={() => setShowDepositModal(false)}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                    stroke="currentColor"
                    className="w-6 h-6"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M6 18 18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
              <div className="mb-6">
                <label className="block text-gray-400 mb-2">
                  Select Amount (USD)
                </label>
                <div className="grid grid-cols-2 gap-3 mb-4">
                  {presetAmounts.map((amount) => (
                    <button
                      key={amount}
                      onClick={() => setDepositAmount(amount.toString())}
                      className={`px-4 py-3 rounded-lg border transition-colors ${
                        depositAmount === amount.toString()
                          ? "bg-[#ff7043] text-white border-[#ff7043]"
                          : "bg-[#23293a] text-gray-300 border-[#353a4d] hover:border-[#ff7043]"
                      }`}
                    >
                      ${amount}
                    </button>
                  ))}
                </div>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                    $
                  </span>
                  <input
                    type="number"
                    value={depositAmount}
                    onChange={(e) => setDepositAmount(e.target.value)}
                    className="w-full pl-8 pr-4 py-2 bg-[#23293a] border border-[#353a4d] rounded-lg text-white focus:outline-none focus:border-[#ff7043]"
                    placeholder="Enter custom amount"
                    min="11"
                    step="0.01"
                  />
                </div>
                <p className="text-xs text-gray-400 mt-2">
                  Minimum deposit amount is $11
                </p>
              </div>
              <div className="flex justify-end gap-4">
                <button
                  onClick={handleDeposit}
                  className="px-4 py-2 bg-[#ff7043] text-white rounded-lg hover:bg-[#bf3c1f] transition-colors"
                >
                  Proceed to Payment
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
