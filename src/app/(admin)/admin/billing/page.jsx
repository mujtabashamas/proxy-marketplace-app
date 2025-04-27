"use client";
import React, { useState, useEffect } from "react";
import Sidebar from "@/components/dashboard/sidebar";
import { useAuth } from "@/context/AuthContext";
import PackageCards from "./PackageCards";
import { getSubscriptionStatus, createSubscription, newBilling } from "@/lib/api-clients/billing";
import { toast } from 'sonner';
import Loader from "@/components/loader";

export default function BillingPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedPkg, setSelectedPkg] = useState(null);
  const [success, setSuccess] = useState(null);
  const [status, setStatus] = useState(null);
  const [statusType, setStatusType] = useState(null);
  const [refreshStatus, setRefreshStatus] = useState(false);
  const [payments, setPayments] = useState([]);

  // --- Timer state for payment expiry ---
  const [remaining, setRemaining] = useState(0);

  // Update timer when payment section active
  useEffect(() => {
    if (statusType !== 'payment' || !status?.expiration_estimate_date) {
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
    // Only trigger when payment section is active and there was actually a countdown
    if (statusType === 'payment' && status?.expiration_estimate_date) {
      setRefreshStatus((prev) => !prev);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remaining]);

  function formatTime(secs) {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }

  React.useEffect(() => {
    async function fetchStatus() {
      // setLoading(true);
      setError(null);
      try {
        const result = await getSubscriptionStatus();
        if(result?.data){
          if(result?.data?.type === "subscription"){
            setStatusType(result?.data?.type || null);
            setStatus(result?.data || null);
            setPayments(result?.data?.payments || []);
          }else{
            setStatusType(result?.data?.type || null);
            setStatus(result?.data?.result || null);
          }

          if(result?.data?.type === "payment-completed"){
           toast.success("Payment completed successfully!"); 
           setRefreshStatus(!refreshStatus);
          }
        }
      } catch (err) {
        setError("Could not fetch subscription status.");
      } finally {
        setLoading(false);
      }
    }
    fetchStatus();
  }, [refreshStatus]);

  // Poll status every 15 seconds if payment or transfer is in progress
  useEffect(() => {
    if (statusType !== 'payment' && statusType !== 'transfer') return;
    const interval = setInterval(() => {
      setRefreshStatus((prev) => !prev);
    }, 15000);
    return () => clearInterval(interval);
  }, [statusType]);

  const handleSelectPackage = async (pkg) => {
    setSelectedPkg(pkg);
    setError(null);
    setSuccess(null);
    setLoading(true); // Show loader while API is running
    try {
      const res = await createSubscription(pkg.uniqueId);
      if (res?.error){
        toast.error(res.error);
        return;
      }

      setRefreshStatus(!refreshStatus);
      toast.success("Subscription created successfully!");
    } catch (err) {
      setError(err.message || "Could not subscribe to package.");
    } finally {
      setLoading(false); // Hide loader after API call
    }
  };

  // Show loader
  if (loading) {
    return (
      <Loader />
    );
  }

  // Not logged in or no user
  // if (!user) {
  //   return (
  //     <div className="flex h-screen w-screen bg-gradient-to-br from-[#181d28] to-[#23293a] text-white items-center justify-center">
  //       <span className="text-lg text-gray-400">Please log in to view billing.</span>
  //     </div>
  //   );
  // }

  // Always prioritize payment/transfer UI if status is payment/transfer, regardless of subscription
  if (statusType === 'payment') {
    const pay = status;
    return (
      <div className="flex h-screen w-screen bg-gradient-to-br from-[#181d28] to-[#23293a] text-white overflow-hidden">
        <Sidebar />
        <main className="flex-1 flex flex-col min-h-screen px-12 py-10 overflow-y-auto items-center justify-center">
          <div className="bg-[#1e2233] rounded-2xl shadow-xl px-12 py-12 flex flex-col items-center gap-8 border border-[#23293a] max-w-2xl w-full">
            <h2 className="text-2xl font-bold text-[#ff7043] mb-2">Payment In Progress</h2>
            <p className="text-gray-300 text-center">Please send exactly <span className="font-bold text-white">{pay.pay_amount} {pay.pay_currency?.toUpperCase()}</span> to the address below:</p>
            <div className="flex flex-col items-center gap-2">
              <span className="text-white font-mono text-lg break-all">{pay.pay_address}</span>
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
              <img src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(pay.pay_address)}`} alt="QR Code" className="mt-2 rounded" />
            </div>
            <div className="grid grid-cols-2 gap-6 w-full mt-6">
              <div className="bg-[#23293a] rounded-lg px-4 py-3 text-sm text-gray-400 flex flex-col items-center">
                <span className="text-gray-400">Network</span>
                <span className="text-white font-semibold uppercase">{pay.network}</span>
              </div>
              <div className="bg-[#23293a] rounded-lg px-4 py-3 text-sm text-gray-400 flex flex-col items-center">
                <span className="text-gray-400">Invoice ID</span>
                <span className="text-white font-mono">{pay.invoice_id || '--'}</span>
              </div>
              <div className="bg-[#23293a] rounded-lg px-4 py-3 text-sm text-gray-400 flex flex-col items-center">
                <span className="text-gray-400">Created</span>
                <span className="text-white">{pay.created_at ? new Date(pay.created_at).toLocaleString() : '--'}</span>
              </div>
              <div className="bg-[#23293a] rounded-lg px-4 py-3 text-sm text-gray-400 flex flex-col items-center">
                <span className="text-gray-400">Expires</span>
                <span className="font-bold text-2xl text-[#ff7043] tracking-wider font-mono mt-1">
                  {pay.expiration_estimate_date ? formatTime(remaining) : '--'}
                </span>
              </div>
              <div className="bg-[#23293a] rounded-lg px-4 py-3 text-sm text-gray-400 flex flex-col items-center">
                <span className="text-gray-400">Amount Received</span>
                <span className="text-white">{pay.actually_paid ? pay.actually_paid + ' ' + pay.pay_currency?.toUpperCase() : '--'}</span>
              </div>
              <div className="bg-[#23293a] rounded-lg px-4 py-3 text-sm text-gray-400 flex flex-col items-center">
                <span className="text-gray-400">Payment Status</span>
                <span className="text-white capitalize">{pay.status || '--'}</span>
              </div>
            </div>
            <div className="text-gray-400 text-xs mt-2 text-center">
              <span>After payment, your subscription will activate automatically.<br/>Waiting for blockchain confirmation...</span>
            </div>
            {/* New Payment Button */}
            <button
              className="px-2 py-2 rounded-lg bg-[#ff7043] text-white font-semibold hover:bg-[#bf3c1f] transition-colors duration-200"
              onClick={async () => {
                setLoading(true);
                await newBilling();
                setRefreshStatus(!refreshStatus);
              }}
            >
              New Payment
            </button>
          </div>
        </main>
      </div>
    );
  }

  if (statusType === 'transfer') {
    return (
      <div className="flex h-screen w-screen bg-gradient-to-br from-[#181d28] to-[#23293a] text-white overflow-hidden">
        <Sidebar />
        <main className="flex-1 flex flex-col min-h-screen px-12 py-10 overflow-y-auto items-center justify-center">
          <div className="bg-[#1e2233] rounded-2xl shadow-xl px-8 py-10 flex flex-col items-center gap-6 border border-[#23293a] max-w-lg w-full">
            <h2 className="text-2xl font-bold text-[#ff7043] mb-2">Transfer In Progress</h2>
            <p className="text-gray-300 text-center">Your balance transfer is being processed. Please wait a moment while we complete your subscription activation.</p>
            <div className="text-gray-400 text-xs mt-2 text-center">
              <span>Once the transfer is confirmed, your subscription will be activated automatically.</span>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // If active subscription (from status API)
  if (statusType === 'subscription' && status?.isSubscribed) {
    const pkg = status.package;
    return (
      <div className="flex h-screen w-screen bg-gradient-to-br from-[#181d28] to-[#23293a] text-white overflow-hidden">
        <Sidebar />
        <main className="flex-1 flex flex-col min-h-screen px-12 py-10 overflow-y-auto">
          <header className="flex items-center justify-between mb-10">
            <div>
              <h2 className="text-3xl font-extrabold tracking-tight mb-1">Billing & Subscription</h2>
              <p className="text-gray-400 text-base">Manage your plan and payments</p>
            </div>
            <div className="flex gap-3"></div>
          </header>
          <section className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
            {/* Example billing cards */}
            <div className="bg-[#1e2233] rounded-2xl p-6 shadow-lg flex flex-col gap-2 border border-[#23293a]">
              <span className="text-[#ff7043] font-bold text-lg">Current Plan</span>
              <span className="text-3xl font-bold">{pkg ? pkg.name : "--"}</span>
              <span className="text-gray-400">Subscription</span>
            </div>
            <div className="bg-[#1e2233] rounded-2xl p-6 shadow-lg flex flex-col gap-2 border border-[#23293a]">
              <span className="text-[#ff7043] font-bold text-lg">Next Payment</span>
              <span className="text-3xl font-bold">{status.subscriptionExpiryDate ? new Date(status.subscriptionExpiryDate).toLocaleDateString() : "--"}</span>
              <span className="text-gray-400">Due Date</span>
            </div>
            <div className="bg-[#1e2233] rounded-2xl p-6 shadow-lg flex flex-col gap-2 border border-[#23293a]">
              <span className="text-[#ff7043] font-bold text-lg">Payments</span>
              <span className="text-3xl font-bold">{payments.length > 0 ? payments[0].payment_id : "--"}</span>
              <span className="text-gray-400">Recent</span>
            </div>
          </section>
          <section className="flex-1 bg-[#181d28]/70 rounded-2xl shadow-xl p-8 border border-[#23293a] min-h-[300px] flex flex-col items-start">
            {/* Payments Table */}
            <div className="w-full overflow-x-auto">
              <table className="min-w-full divide-y divide-[#23293a] text-left">
                <thead>
                  <tr>
                    <th className="px-4 py-2 text-xs font-bold text-gray-400 uppercase">Date</th>
                    <th className="px-4 py-2 text-xs font-bold text-gray-400 uppercase">Invoice ID</th>
                    <th className="px-4 py-2 text-xs font-bold text-gray-400 uppercase">Status</th>
                    <th className="px-4 py-2 text-xs font-bold text-gray-400 uppercase">Amount</th>
                    <th className="px-4 py-2 text-xs font-bold text-gray-400 uppercase">Received</th>
                    <th className="px-4 py-2 text-xs font-bold text-gray-400 uppercase">Network</th>
                    <th className="px-4 py-2 text-xs font-bold text-gray-400 uppercase">Invoice</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#23293a]">
                  {payments.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="text-center text-gray-500 py-8">No payments found.</td>
                    </tr>
                  ) : (
                    payments.map((p, idx) => (
                      <tr key={p.payment_id || idx} className="hover:bg-[#23293a] transition-colors">
                        <td className="px-4 py-2 font-mono text-xs whitespace-nowrap">{p.created_at ? new Date(p.created_at).toLocaleString() : '--'}</td>
                        <td className="px-4 py-2 font-mono text-xs whitespace-nowrap">{p.invoice_id || '--'}</td>
                        <td className="px-4 py-2 font-semibold capitalize whitespace-nowrap">
                          <span className={
                            p.status === 'finished'
                              ? 'text-green-400'
                              : p.status === 'waiting'
                              ? 'text-yellow-400'
                              : p.status === 'failed' || p.status === 'expired'
                              ? 'text-red-500'
                              : 'text-gray-300'
                          }>
                            {p.status || '--'}
                          </span>
                        </td>
                        <td className="px-4 py-2 font-mono text-xs whitespace-nowrap">{p.price_amount} {p.price_currency?.toUpperCase() || '--'}</td>
                        <td className="px-4 py-2 font-mono text-xs whitespace-nowrap">{p.amount_received ?? '--'} {p.pay_currency?.toUpperCase() || '--'}</td>
                        <td className="px-4 py-2 font-mono text-xs whitespace-nowrap">{p.network || '--'}</td>
                        <td className="px-4 py-2">
                          <a
                            href={`https://nowpayments.io/payment?iid=${p.invoice_id}&paymentId=${p.payment_id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center w-8 h-8 rounded-full hover:bg-[#23293a] transition-colors"
                            title="Open payment link"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-[#ff7043]">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 6.75V6A2.25 2.25 0 0 0 15 3.75h-6A2.25 2.25 0 0 0 6.75 6v12A2.25 2.25 0 0 0 9 20.25h6A2.25 2.25 0 0 0 17.25 18v-.75M15.75 8.25 21 3m0 0v4.125M21 3h-4.125" />
                            </svg>
                          </a>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </main>
      </div>
    );
  }

  // Default: not subscribed, no payment/transfer in progress
  // Show package selection UI
  return (
    <div className="flex h-screen w-screen bg-gradient-to-br from-[#181d28] to-[#23293a] text-white overflow-hidden">
      <Sidebar />
      <main className="flex-1 flex flex-col min-h-screen px-12 py-10 overflow-y-auto">
        <header className="mb-10">
          <h2 className="text-3xl font-extrabold tracking-tight mb-1">Choose a Subscription Plan</h2>
          <p className="text-gray-400 text-base">Select a plan to unlock full access to proxies and features.</p>
        </header>
        {error && <div className="mb-4 text-red-400">{error}</div>}
        {success && <div className="mb-4 text-green-400">{success}</div>}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Left: Package Cards - make it full width if right is empty */}
          <div className="col-span-1 md:col-span-2">
            <PackageCards onSelect={handleSelectPackage} />
          </div>
        </div>
      </main>
    </div>
  );
}