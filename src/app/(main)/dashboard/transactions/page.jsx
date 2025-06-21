"use client";
import React, { useState, useEffect } from "react";
import Sidebar from "@/components/dashboard/sidebar";
import { useAuth } from "@/context/AuthContext";
import {
  createPayment,
  getDeposits,
  updatePaymentStatus,
  getSubscriptionStatus,
  getTransactions,
  getCurrency,
} from "@/lib/api-clients/billing";
import { toast } from "sonner";
import Loader from "@/components/loader";

export default function BillingPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [status, setStatus] = useState(null);
  const [statusType, setStatusType] = useState(null);
  const [refreshStatus, setRefreshStatus] = useState(false);
  const [deposits, setDeposits] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [showDepositModal, setShowDepositModal] = useState(false);
  const [depositAmount, setDepositAmount] = useState("");
  const [confirmationType, setConfirmationType] = useState(null);
  const [confirmationData, setConfirmationData] = useState(null);
  const [currency, setCurrency] = useState([]);
  const [selectedCurrency, setSelectedCurrency] = useState(null);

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
    if (statusType !== "payment" || !status?.result?.expiration_estimate_date) {
      setRemaining(0);
      return;
    }
    const expiry = new Date(status.result.expiration_estimate_date);
    function calcRemaining() {
      return Math.max(0, Math.floor((expiry - new Date()) / 1000));
    }
    setRemaining(calcRemaining());
    const interval = setInterval(() => {
      setRemaining(calcRemaining());
    }, 1000);
    return () => clearInterval(interval);
  }, [statusType, status?.result?.expiration_estimate_date]);

  // When timer goes to 0, call status once again
  useEffect(() => {
    console.log("user", user);
    let isMounted = true; // Add mounted flag

    async function checkStatus() {
      if (
        (statusType === "payment" &&
          status?.result?.expiration_estimate_date) ||
        user?.paymentId
      ) {
        try {
          const res = await getSubscriptionStatus();
          if (!isMounted) return; // Don't update state if component unmounted

          if (res?.data?.type === "payment-completed") {
            setConfirmationType("success");
            setConfirmationData(res.data.result);
            setStatusType(null);
            setStatus(null);
          } else if (res?.data?.type === "payment-expired") {
            setConfirmationType("failure");
            setConfirmationData(res.data.result);
            setStatusType(null);
            setStatus(null);
          }
        } catch (error) {
          console.error("Error checking status:", error);
        }
      }
    }

    // Run immediately when component mounts or dependencies change
    checkStatus();

    // Set up interval
    const interval = setInterval(checkStatus, 10000);

    // Cleanup function
    return () => {
      isMounted = false; // Set flag to false when component unmounts
      clearInterval(interval);
    };
  }, [statusType, user]); // Remove status from dependencies

  // Fetch deposits and transactions
  useEffect(() => {
    async function fetchData() {
      setError(null);
      setLoading(true);
      try {
        // Fetch both deposits and transactions
        const result = await getTransactions();
        if (result?.data) {
          // Merge and sort by date
          const deposits = (result.data.deposits || []).map((d) => ({
            ...d,
            _type: "Payment",
          }));
          const txs = (result.data.transactions || []).map((t) => ({
            ...t,
            _type: "Proxy Purchase",
          }));
          const merged = [...deposits, ...txs].sort(
            (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
          );
          setDeposits(deposits);
          setTransactions(merged);
        } else {
          setDeposits([]);
          setTransactions([]);
        }
      } catch (err) {
        setError("Could not fetch data.");
        setDeposits([]);
        setTransactions([]);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [refreshStatus]);

  const handleDeposit = async () => {
    // if (
    //   !depositAmount ||
    //   isNaN(depositAmount) ||
    //   parseFloat(depositAmount) < 11
    // ) {
    //   toast.error("Minimum deposit amount is $11");
    //   return;
    // }
    setLoading(true);
    setError(null);
    try {
      const res = await createPayment(
        parseFloat(depositAmount),
        selectedCurrency
      );
      if (res?.error) {
        toast.error(res.message);
        return;
      }
      toast.success("Payment created successfully");
      setShowDepositModal(false);
      setDepositAmount("");
      setStatusType("payment");
      setStatus(res.data.result);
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

  // Show error message if error exists
  if (error) {
    return (
      <div className="flex h-screen w-screen bg-gradient-to-br from-[#181d28] to-[#23293a] text-white overflow-hidden items-center justify-center">
        <Sidebar />
        <main className="flex-1 flex flex-col items-center justify-center">
          <div className="bg-[#1e2233] rounded-2xl shadow-xl px-12 py-12 flex flex-col items-center gap-8 border border-[#23293a] max-w-2xl w-full">
            <h2 className="text-2xl font-bold text-[#ff7043] mb-2">Error</h2>
            <p className="text-red-400 text-center">{error}</p>
            <button
              className="px-4 py-2 bg-[#ff7043] text-white rounded-lg hover:bg-[#bf3c1f] transition-colors duration-200 mt-4"
              onClick={() => {
                setError(null);
                setRefreshStatus((prev) => !prev);
              }}
            >
              Retry
            </button>
          </div>
        </main>
      </div>
    );
  }

  // Payment in progress UI
  if (statusType === "payment") {
    const pay = status?.result || {};
    return (
      <div className="flex h-screen w-screen bg-gradient-to-br from-[#181d28] to-[#23293a] text-white overflow-hidden">
        <Sidebar />
        <main className="flex-1 flex flex-col min-h-screen px-12 py-10 overflow-y-auto items-center justify-center">
          <div className="bg-[#1e2233] rounded-2xl shadow-xl px-12 py-12 flex flex-col items-center gap-8 border border-[#23293a] max-w-2xl w-full">
            <h2 className="text-2xl font-bold text-[#ff7043] mb-2">
              Payment In Progress
            </h2>
            <div className="flex items-center justify-center space-x-2 bg-[#1e2235] p-3 rounded-lg border border-[#2a2f45] shadow-sm">
              <span className="text-gray-300">Please send exactly</span>
              <div className="flex items-center bg-[#23293a] px-3 py-1.5 rounded-md border border-[#353a4d]">
                <span className="font-mono font-bold text-white">
                  {pay.pay_amount} {pay.pay_currency?.toUpperCase()}
                </span>
              </div>
              <button
                className="flex items-center justify-center px-3 py-1.5 rounded-md bg-[#2a2f45] text-gray-200 hover:bg-[#353a4d] hover:text-white transition-colors duration-200 border border-[#353a4d] text-sm font-medium"
                onClick={() => {
                  navigator.clipboard.writeText(pay.pay_amount);
                  toast.success("Amount copied to clipboard!");
                }}
              >
                Copy
              </button>
            </div>
            to the address below:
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
                  {status?.status || "--"}
                </span>
              </div>
            </div>
            <div className="text-gray-400 text-xs mt-2 text-center">
              <span>
                After payment, your balance will be added to your account.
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

  // Show payment confirmation/failure
  if (confirmationType === "success") {
    return (
      <div className="flex h-screen w-screen bg-gradient-to-br from-[#181d28] to-[#23293a] text-white overflow-hidden items-center justify-center">
        <Sidebar />
        <main className="flex-1 flex flex-col items-center justify-center">
          <div className="bg-[#1e2233] rounded-2xl shadow-xl px-12 py-12 flex flex-col items-center gap-8 border border-[#23293a] max-w-2xl w-full">
            <h2 className="text-2xl font-bold text-green-400 mb-2">
              Payment Successful!
            </h2>
            <p className="text-white text-center">
              Your payment was confirmed and your balance has been updated.
            </p>
            <div className="mt-4 text-gray-300 text-sm">
              <div>
                Amount:{" "}
                <span className="font-bold">
                  {confirmationData?.pay_amount}{" "}
                  {confirmationData?.pay_currency?.toUpperCase()}
                </span>
              </div>
              <div>
                Network:{" "}
                <span className="font-bold">{confirmationData?.network}</span>
              </div>
              <div>
                Invoice ID:{" "}
                <span className="font-mono">
                  {confirmationData?.invoice_id || "--"}
                </span>
              </div>
            </div>
            <button
              className="px-4 py-2 bg-[#ff7043] text-white rounded-lg hover:bg-[#bf3c1f] transition-colors duration-200 mt-4"
              onClick={() => {
                setConfirmationType(null);
                setConfirmationData(null);
                setRefreshStatus((prev) => !prev);
              }}
            >
              Back to Billing
            </button>
          </div>
        </main>
      </div>
    );
  }
  if (confirmationType === "failure") {
    return (
      <div className="flex h-screen w-screen bg-gradient-to-br from-[#181d28] to-[#23293a] text-white overflow-hidden items-center justify-center">
        <Sidebar />
        <main className="flex-1 flex flex-col items-center justify-center">
          <div className="bg-[#1e2233] rounded-2xl shadow-xl px-12 py-12 flex flex-col items-center gap-8 border border-[#23293a] max-w-2xl w-full">
            <h2 className="text-2xl font-bold text-red-400 mb-2">
              Payment Failed or Expired
            </h2>
            <p className="text-white text-center">
              Your payment was not confirmed. Please try again or contact
              support if you were charged.
            </p>
            <div className="mt-4 text-gray-300 text-sm">
              <div>
                Amount:{" "}
                <span className="font-bold">
                  {confirmationData?.pay_amount}{" "}
                  {confirmationData?.pay_currency?.toUpperCase()}
                </span>
              </div>
              <div>
                Network:{" "}
                <span className="font-bold">{confirmationData?.network}</span>
              </div>
              <div>
                Invoice ID:{" "}
                <span className="font-mono">
                  {confirmationData?.invoice_id || "--"}
                </span>
              </div>
            </div>
            <button
              className="px-4 py-2 bg-[#ff7043] text-white rounded-lg hover:bg-[#bf3c1f] transition-colors duration-200 mt-4"
              onClick={() => {
                setConfirmationType(null);
                setConfirmationData(null);
                setRefreshStatus((prev) => !prev);
              }}
            >
              Back to Billing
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
              Transactions & Balance
            </h2>
            <p className="text-gray-400 text-base">
              Manage your balance and payments
            </p>
          </div>
          <button
            onClick={() => {
              setCurrency([
                { name: "USDT/ETH", value: "USDTERC20" },
                { name: "USDT/TRX", value: "USDTTRC20" },
                { name: "USDT/MATIC", value: "USDTMATIC" },
                { name: "USDT/BSC", value: "USDTBSC" },
                { name: "USDT/SOL", value: "USDTSOL" },
                { name: "BTC", value: "BTC" },
                { name: "ETH", value: "ETH" },
                { name: "LTC", value: "LTC" },
                { name: "SOL", value: "SOL" },
              ]);
              if (statusType !== "payment") setShowDepositModal(true);
            }}
            className={`px-4 py-2 bg-[#ff7043] text-white rounded-lg hover:bg-[#bf3c1f] transition-colors duration-200 ${
              statusType === "payment" ? "opacity-50 cursor-not-allowed" : ""
            }`}
            disabled={statusType === "payment"}
          >
            Deposit Funds
          </button>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          <div className="bg-[#1e2233] rounded-2xl p-6 shadow-lg flex flex-col gap-2 border border-[#23293a]">
            <span className="text-[#ff7043] font-bold text-lg">
              Current Balance
            </span>
            <span className="text-3xl font-bold">
              {user?.balance.toFixed(0) || 0} USD
            </span>
            <span className="text-gray-400">Available Funds</span>
          </div>
          <div className="bg-[#1e2233] rounded-2xl p-6 shadow-lg flex flex-col gap-2 border border-[#23293a]">
            <span className="text-[#ff7043] font-bold text-lg">
              Last Payment
            </span>
            <span className="text-3xl font-bold">
              {(() => {
                const lastFinished = deposits.find(
                  (d) => d.status === "finished"
                );
                return lastFinished
                  ? `${lastFinished.amount.toFixed(0)} USD`
                  : "--";
              })()}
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
                    Transaction Type
                  </th>
                  <th className="px-4 py-2 text-xs font-bold text-gray-400 uppercase">
                    Amount
                  </th>
                  <th className="px-4 py-2 text-xs font-bold text-gray-400 uppercase">
                    Notes
                  </th>
                  <th className="px-4 py-2 text-xs font-bold text-gray-400 uppercase">
                    Details
                  </th>
                  <th className="px-4 py-2 text-xs font-bold text-gray-400 uppercase">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#23293a]">
                {transactions.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="text-center text-gray-500 py-8">
                      No transactions found.
                    </td>
                  </tr>
                ) : (
                  transactions.map((item) => (
                    <tr
                      key={item._id}
                      className="hover:bg-[#23293a] transition-colors"
                    >
                      <td className="px-4 py-2 font-mono text-xs whitespace-nowrap">
                        {item.createdAt
                          ? new Date(item.createdAt).toLocaleString()
                          : "--"}
                      </td>
                      <td className="px-4 py-2 font-semibold capitalize whitespace-nowrap">
                        {item.type ? item.type : item._type || "-"}
                      </td>
                      <td className="px-4 py-2 font-mono text-xs whitespace-nowrap">
                        {item.amount && !isNaN(item.amount)
                          ? item.type === "Manual Adjustment"
                            ? item.adjustmentType === "add"
                              ? "+" + Number(item.amount).toFixed(0)
                              : "-" + Number(item.amount).toFixed(0)
                            : item.type === "purchase" || item.type === "extend"
                            ? Number(item?.amount).toFixed(2)
                            : Number(item?.result?.pay_amount).toFixed(2)
                          : "0"}{" "}
                        {item.currency?.toUpperCase?.() ?? "USD"}
                      </td>
                      <td className="px-4 py-2 text-xs">{item.notes || "-"}</td>
                      <td className="px-4 py-2 text-xs">
                        {item._type === "Payment" ? (
                          <>
                            Currency:{" "}
                            {item.result?.pay_currency?.toUpperCase?.() || "-"}
                            <br />
                            {item.result?.invoice_id && (
                              <>
                                Invoice:{" "}
                                <span className="font-mono">
                                  {item.result.invoice_id}
                                </span>
                                <br />
                              </>
                            )}
                            {item.status === "waiting" && (
                              <button
                                onClick={() => {
                                  setShowDepositModal(false);
                                  setStatusType("payment");
                                  setStatus(item ?? {});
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
                          </>
                        ) : (
                          <>
                            <span className="font-mono">
                              {item.type}
                              {/* Type:{" "}
                              {item.type === "purchase" ? "Purchase" : "Extend"} */}
                            </span>
                            <br />
                            {item.duration ? `Duration: ${item.duration}` : ""}
                          </>
                        )}
                      </td>
                      <td
                        className={`px-4 py-2 text-xs ${
                          item.status === "finished" ||
                          item.status === "success"
                            ? "text-green-500"
                            : "text-red-500"
                        }`}
                      >
                        {item.status.toUpperCase()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Deposit Modal */}
        {showDepositModal && statusType !== "payment" && (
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
                      onClick={() => setDepositAmount(amount)}
                      className={`px-4 py-3 rounded-lg border transition-colors ${
                        depositAmount === amount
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
                {currency && currency.length > 0 && (
                  <div className="relative w-full mt-4">
                    <label className="block text-sm font-medium text-gray-300 mb-1">
                      Select Currency
                    </label>
                    <select
                      key={currency}
                      onChange={(e) => setSelectedCurrency(e.target.value)}
                      className="w-full px-4 py-3 bg-[#23293a] border border-[#353a4d] rounded-lg text-white focus:outline-none focus:border-[#ff7043] transition-colors appearance-none"
                      style={{
                        backgroundImage:
                          "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%239ca3af'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E\")",
                        backgroundRepeat: "no-repeat",
                        backgroundPosition: "right 0.75rem center",
                        backgroundSize: "1.25em 1.25em",
                        paddingRight: "2.5rem",
                      }}
                      value={selectedCurrency || ""}
                    >
                      <option value="" disabled>
                        Select a currency
                      </option>
                      {currency.map((curr) => (
                        <option
                          key={curr.value}
                          value={curr.value}
                          className="bg-[#1a1e2e] text-white"
                        >
                          {curr.name}
                        </option>
                      ))}
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400 mt-6">
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 9l-7 7-7-7"
                        />
                      </svg>
                    </div>
                  </div>
                )}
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
      <a
        href="https://t.me/your_channel"
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-5 right-5 z-50 p-2 rounded-full bg-[#0088cc] hover:bg-[#0077b5] transition-all duration-300 shadow-lg hover:shadow-xl"
        aria-label="Join us on Telegram"
      >
        <svg
          className="w-5 h-5 text-white"
          fill="currentColor"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.894 8.221l-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.446 1.394c-.14.18-.357.223-.535.223l.19-2.694 4.904-4.43c.213-.19-.047-.295-.327-.105L9.32 13.617l-2.53-.786c-.55-.172-.56-.557.127-.824l9.873-3.801c.456-.204.856.11.104.015z" />
        </svg>
      </a>
    </div>
  );
}
