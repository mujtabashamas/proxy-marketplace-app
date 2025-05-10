"use client";

import Sidebar from "@/components/dashboard/sidebar";
import { useEffect, useState } from "react";
import { getProxies } from "@/lib/api-clients/proxies";
import { getBalance } from "@/lib/api-clients/auth";
import {
  FaGlobe,
  FaMapMarkerAlt,
  FaNetworkWired,
  FaKey,
  FaDollarSign,
} from "react-icons/fa";

export default function StorePage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [balance, setBalance] = useState(0);
  useEffect(() => {
    setLoading(true);
    getProxies()
      .then((res) => {
        if (res.error) throw new Error(res.message);
        setProducts(res.data.AllProducts || []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));

    getBalance()
      .then((res) => {
        setBalance(res.data.balance);
      })
      .catch((err) => setError(err.message));
  }, []);

  return (
    <>
      <div className="flex h-screen w-screen bg-gradient-to-br from-[#181d28] to-[#23293a] text-white overflow-hidden">
        <Sidebar />
        <main className="flex-1 flex flex-col min-h-screen px-12 py-10 overflow-y-auto">
          {/* Dashboard Header */}
          <header className="flex items-center justify-between mb-10">
            <div>
              <h2 className="text-3xl font-extrabold tracking-tight mb-1">
                Store
              </h2>
              <p className="text-gray-400 text-base">
                Browse and purchase available proxies with your balance.
              </p>
            </div>
          </header>
          {/* Proxies Grid */}
          <section className="w-full">
            {loading ? (
              <div className="text-gray-400 text-center py-20 text-xl font-semibold">
                Loading available proxies...
              </div>
            ) : error ? (
              <div className="text-red-400 text-center py-20 text-xl font-semibold">
                {error}
              </div>
            ) : products.length === 0 ? (
              <div className="text-gray-400 text-center py-20 text-xl font-semibold">
                No proxies available for purchase.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 pb-16">
                {products.map((proxy) => (
                  <div
                    key={proxy._id}
                    className="bg-[#1e2233] rounded-2xl border border-[#23293a] shadow-lg p-6 flex flex-col gap-3 transition-transform duration-200 hover:-translate-y-1 hover:shadow-xl"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-lg font-bold text-white truncate">
                        {proxy.portName || "Proxy"}
                      </span>
                      <span className="flex items-center gap-1 text-yellow-400 font-bold text-base bg-[#181d28]/80 px-3 py-1 rounded-full shadow-sm">
                        <FaDollarSign className="inline-block text-yellow-400" />
                        {proxy.price || 10}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2 text-xs text-gray-300 mb-2">
                      <span className="flex items-center gap-1 bg-[#23293a]/60 px-2 py-1 rounded-full">
                        <FaGlobe className="text-blue-300" />{" "}
                        {proxy.country || "N/A"}
                      </span>
                      <span className="flex items-center gap-1 bg-[#23293a]/60 px-2 py-1 rounded-full">
                        <FaMapMarkerAlt className="text-green-300" />{" "}
                        {proxy.region || "N/A"}
                      </span>
                    </div>
                    <div className="flex flex-col gap-1 text-gray-200 text-xs bg-[#23293a]/40 rounded-lg p-3 mb-2">
                      <span className="flex items-center gap-2">
                        <FaKey className="text-orange-400" />{" "}
                        <span className="font-mono">HTTP:</span>{" "}
                        <span className="font-semibold">
                          {proxy.portHttp || "--"}
                        </span>
                      </span>
                      <span className="flex items-center gap-2">
                        <FaKey className="text-blue-400" />{" "}
                        <span className="font-mono">SOCKS5:</span>{" "}
                        <span className="font-semibold">
                          {proxy.portSocks5 || "--"}
                        </span>
                      </span>
                    </div>
                    <div className="text-xs text-gray-400 mb-2 truncate">
                      Port UID: {proxy.portUID}
                    </div>
                    <button
                      className={`mt-2 bg-yellow-600 hover:bg-yellow-700 text-white font-bold py-2 px-4 rounded-lg shadow transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-yellow-400/50 ${
                        balance < (proxy.price || 10)
                          ? "opacity-50 cursor-not-allowed"
                          : ""
                      }`}
                      disabled={balance < (proxy.price || 10)}
                      // onClick={() => handleBuy(proxy)}
                    >
                      Buy Now
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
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
    </>
  );
}
