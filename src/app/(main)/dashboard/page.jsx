"use client";
import React from "react";
import Sidebar from "@/components/dashboard/sidebar";

export default function AnalyticsPage() {
  return (
    <div className="flex h-screen w-screen bg-gradient-to-br from-[#181d28] to-[#23293a] text-white overflow-hidden">
      <Sidebar />
      <main className="flex-1 flex flex-col min-h-screen px-12 py-10 overflow-y-auto">
        <header className="flex items-center justify-between mb-10">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight mb-1">Dashboard Analytics</h2>
            <p className="text-gray-400 text-base">Overview of your proxy usage and billing activity</p>
          </div>
          {/* <div className="flex gap-3">
            <input
              type="text"
              placeholder="Search..."
              className="bg-[#23293a] border-none rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#ff7043]"
            />
          </div> */}
        </header>
        <section className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {/* Example analytics cards */}
          <div className="bg-[#1e2233] rounded-2xl p-6 shadow-lg flex flex-col gap-2 border border-[#23293a]">
            <span className="text-[#ff7043] font-bold text-lg">Proxies</span>
            <span className="text-3xl font-bold">--</span>
            <span className="text-gray-400">Active Proxies</span>
          </div>
          <div className="bg-[#1e2233] rounded-2xl p-6 shadow-lg flex flex-col gap-2 border border-[#23293a]">
            <span className="text-[#ff7043] font-bold text-lg">Billing</span>
            <span className="text-3xl font-bold">--</span>
            <span className="text-gray-400">Current Plan</span>
          </div>
          <div className="bg-[#1e2233] rounded-2xl p-6 shadow-lg flex flex-col gap-2 border border-[#23293a]">
            <span className="text-[#ff7043] font-bold text-lg">Usage</span>
            <span className="text-3xl font-bold">--</span>
            <span className="text-gray-400">Data Used</span>
          </div>
        </section>
        <section className="flex-1 bg-[#181d28]/70 rounded-2xl shadow-xl p-8 border border-[#23293a] min-h-[300px] flex flex-col justify-center items-center">
          {/* Placeholder for charts, tables, or recent activity */}
          <span className="text-gray-400 text-lg">Analytics charts and recent activity will appear here.</span>
        </section>
      </main>
    </div>
  );
}