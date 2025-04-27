"use client";
import React from "react";
import Sidebar from "@/components/dashboard/sidebar";

export default function BillingPage() {
  return (
    <div className="flex h-screen w-screen bg-gradient-to-br from-[#181d28] to-[#23293a] text-white overflow-hidden">
      <Sidebar />
      <main className="flex-1 flex flex-col min-h-screen px-12 py-10 overflow-y-auto">
        <header className="flex items-center justify-between mb-10">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight mb-1">Billing & Subscription</h2>
            <p className="text-gray-400 text-base">Manage your plan, payments, and invoices</p>
          </div>
          <div className="flex gap-3">
            {/* Example: Add quick actions, filters, etc. */}
          </div>
        </header>
        <section className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {/* Example billing cards */}
          <div className="bg-[#1e2233] rounded-2xl p-6 shadow-lg flex flex-col gap-2 border border-[#23293a]">
            <span className="text-[#ff7043] font-bold text-lg">Current Plan</span>
            <span className="text-3xl font-bold">--</span>
            <span className="text-gray-400">Subscription</span>
          </div>
          <div className="bg-[#1e2233] rounded-2xl p-6 shadow-lg flex flex-col gap-2 border border-[#23293a]">
            <span className="text-[#ff7043] font-bold text-lg">Next Payment</span>
            <span className="text-3xl font-bold">--</span>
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
