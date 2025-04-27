"use client";
import React, { useState } from "react";
import Sidebar from "@/components/dashboard/sidebar";
import { useAuth } from "@/context/AuthContext";
import PackageCards from "./PackageCards";
import { getSubscriptionStatus, createSubscription } from "@/lib/api-clients/subscription";

export default function BillingPage() {
  const { user } = useAuth();
  const [subStatus, setSubStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedPkg, setSelectedPkg] = useState(null);
  const [success, setSuccess] = useState(null);

  React.useEffect(() => {
    async function fetchStatus() {
      setLoading(true);
      setError(null);
      try {
        const status = await getSubscriptionStatus();
        setSubStatus(status?.data || null);
      } catch (err) {
        setError("Could not fetch subscription status.");
      } finally {
        setLoading(false);
      }
    }
    fetchStatus();
  }, []);

  const handleSelectPackage = async (pkg) => {
    setSelectedPkg(pkg);
    setError(null);
    setSuccess(null);
    try {
      const res = await createSubscription(pkg.uniqueId);
      if (res?.error) throw new Error(res.error);
      setSuccess("Subscription created! Refresh to see your new plan.");
    } catch (err) {
      setError(err.message || "Could not subscribe to package.");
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

  // Not subscribed: show packages
  if (!user.isSubscribed) {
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
          <PackageCards onSelect={handleSelectPackage} />
        </main>
      </div>
    );
  }

  // Subscribed: show billing dashboard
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
            <span className="text-3xl font-bold">{user.package ? user.package : "--"}</span>
            <span className="text-gray-400">Subscription</span>
          </div>
          <div className="bg-[#1e2233] rounded-2xl p-6 shadow-lg flex flex-col gap-2 border border-[#23293a]">
            <span className="text-[#ff7043] font-bold text-lg">Next Payment</span>
            <span className="text-3xl font-bold">{user.subscriptionExpiryDate ? new Date(user.subscriptionExpiryDate).toLocaleDateString() : "--"}</span>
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
