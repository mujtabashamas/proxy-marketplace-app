"use client";
import React, { useState } from "react";
import Sidebar from "@/components/dashboard/sidebar";
import { useAuth } from "@/context/AuthContext";
import PackageCards from "./PackageCards";
import { getSubscriptionStatus, createSubscription } from "@/lib/api-clients/subscription";
import { toast } from 'sonner';

export default function BillingPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedPkg, setSelectedPkg] = useState(null);
  const [success, setSuccess] = useState(null);
  const [status, setStatus] = useState(null);
  const [statusType, setStatusType] = useState(null);
  const [refreshStatus, setRefreshStatus] = useState(false);

  React.useEffect(() => {
    async function fetchStatus() {
      setLoading(true);
      setError(null);
      try {
        const result = await getSubscriptionStatus();
        if(result?.data?.result){
          setStatusType(result?.data?.type || null);
          setStatus(result?.data?.result || null);
        }
      } catch (err) {
        setError("Could not fetch subscription status.");
      } finally {
        setLoading(false);
      }
    }
    fetchStatus();
  }, [refreshStatus]);

  const handleSelectPackage = async (pkg) => {
    setSelectedPkg(pkg);
    setError(null);
    setSuccess(null);
    setPaymentPending(null);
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
      <div className="flex h-screen w-screen bg-gradient-to-br from-[#181d28] to-[#23293a] text-white items-center justify-center">
        <span className="text-lg text-gray-400">Loading billing info...</span>
      </div>
    );
  }

  // Not logged in or no user
  if (!user) {
    return (
      <div className="flex h-screen w-screen bg-gradient-to-br from-[#181d28] to-[#23293a] text-white items-center justify-center">
        <span className="text-lg text-gray-400">Please log in to view billing.</span>
      </div>
    );
  }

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
                <span className="text-white">{pay.expiration_estimate_date ? new Date(pay.expiration_estimate_date).toLocaleString() : '--'}</span>
              </div>
              <div className="bg-[#23293a] rounded-lg px-4 py-3 text-sm text-gray-400 flex flex-col items-center">
                <span className="text-gray-400">Amount Received</span>
                <span className="text-white">{pay.amount_received ? pay.amount_received + ' ' + pay.pay_currency?.toUpperCase() : '--'}</span>
              </div>
              <div className="bg-[#23293a] rounded-lg px-4 py-3 text-sm text-gray-400 flex flex-col items-center">
                <span className="text-gray-400">Payment Status</span>
                <span className="text-white capitalize">{pay.payment_status || '--'}</span>
              </div>
            </div>
            <div className="text-gray-400 text-xs mt-2 text-center">
              <span>After payment, your subscription will activate automatically.<br/>Waiting for blockchain confirmation...</span>
            </div>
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
              <p className="text-gray-400 text-base">Manage your plan, payments, and invoices</p>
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
              <span className="text-[#ff7043] font-bold text-lg">Invoices</span>
              <span className="text-3xl font-bold">--</span>
              <span className="text-gray-400">Recent</span>
            </div>
          </section>
          <section className="flex-1 bg-[#181d28]/70 rounded-2xl shadow-xl p-8 border border-[#23293a] min-h-[300px] flex flex-col justify-center items-center">
            {/* Placeholder for billing table or subscription management UI */}
            <span className="text-gray-400 text-lg">Billing history, invoices, and subscription management will appear here.</span>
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