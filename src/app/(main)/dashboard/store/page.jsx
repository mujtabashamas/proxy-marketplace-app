"use client";

import Sidebar from "@/components/dashboard/sidebar";
import { useEffect, useState } from "react";
// import { getProxies } from "@/lib/api-clients/proxies";
import { getBalance } from "@/lib/api-clients/auth";
import { FaGlobe, FaMapMarkerAlt, FaKey, FaDollarSign } from "react-icons/fa";
import { purchaseDigitalProduct } from "@/lib/api-clients/billing";
import { FiLoader } from "react-icons/fi";
import { getProducts } from "@/lib/api-clients/product";
export default function StorePage() {
  const [products, setProducts] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showToast, setShowToast] = useState(false);
  const [message, setMessage] = useState(null);
  const [success, setSuccess] = useState(false);
  const [balance, setBalance] = useState(0);
  const [purchaseLoading, setPurchaseLoading] = useState(false);
  const [purchaseLoadingId, setPurchaseLoadingId] = useState(null);
  const [buyModal, setBuyModal] = useState({ open: false, proxy: null });
  const [selectedDuration, setSelectedDuration] = useState("daily");
  const [filterCountry, setFilterCountry] = useState(() =>
    typeof window !== "undefined"
      ? localStorage.getItem("storeFilterCountry") || ""
      : ""
  );
  const [filterCarrier, setFilterCarrier] = useState(() =>
    typeof window !== "undefined"
      ? localStorage.getItem("storeFilterCarrier") || ""
      : ""
  );
  const [search, setSearch] = useState(() =>
    typeof window !== "undefined"
      ? localStorage.getItem("storeSearchName") || ""
      : ""
  );

  useEffect(() => {
    setLoading(true);
    getProducts()
      .then((res) => {
        if (res.error) throw new Error(res.message);
        setProducts(res.data || []);
        setAllProducts(res.data || []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));

    getBalance()
      .then((res) => {
        setBalance(res.data.balance);
      })
      .catch((err) => setError(err.message));
  }, []);

  // Persist filters/search in localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("storeFilterCountry", filterCountry);
      localStorage.setItem("storeFilterCarrier", filterCarrier);
      localStorage.setItem("storeSearchName", search);
    }
  }, [filterCountry, filterCarrier, search]);

  // Filtering and searching logic
  const filteredProducts = products.filter((product) => {
    const matchesCountry = filterCountry
      ? product.country?.toLowerCase() === filterCountry.toLowerCase()
      : true;
    const matchesCarrier = filterCarrier
      ? product.carrier?.toLowerCase() === filterCarrier.toLowerCase()
      : true;
    const matchesSearch = search
      ? product.name?.toLowerCase().includes(search.toLowerCase())
      : true;
    return matchesCountry && matchesCarrier && matchesSearch;
  });

  // Unique country/carrier lists from allProducts
  const countryOptions = [
    ...new Set(allProducts.map((p) => p.country).filter(Boolean)),
  ];
  const carrierOptions = [
    ...new Set(allProducts.map((p) => p.carrier).filter(Boolean)),
  ];

  const handleBuy = (proxy) => {
    setBuyModal({ open: true, proxy });
    setSelectedDuration("daily");
  };

  const handleConfirmBuy = async () => {
    if (!buyModal.proxy) return;
    setPurchaseLoadingId(buyModal.proxy._id);
    setPurchaseLoading(true);
    try {
      const res = await purchaseDigitalProduct(
        buyModal.proxy._id,
        selectedDuration
      );
      if (res.error) throw new Error(res.message);
      setPurchaseLoading(false);
      setBuyModal({ open: false, proxy: null });
      setMessage(res.message);
      setSuccess(true);
      setShowToast(true);
      setTimeout(() => setShowToast(false), 1500);
      setProducts((prev) =>
        prev.map((p) =>
          p._id === res.data.product._id
            ? { ...p, availablePorts: res.data.product.availablePorts }
            : p
        )
      );
      setAllProducts((prev) =>
        prev.map((p) =>
          p._id === res.data.product._id
            ? { ...p, availablePorts: res.data.product.availablePorts }
            : p
        )
      );
    } catch (err) {
      setPurchaseLoading(false);
      setError(err.message);
      setShowToast(true);
      setTimeout(() => setShowToast(false), 1500);
    }
  };

  return (
    <>
      <div className="flex h-screen w-screen bg-gradient-to-br from-[#181d28] to-[#23293a] text-white overflow-hidden">
        <Sidebar />
        <main className="flex-1 flex flex-col min-h-screen px-12 py-10 overflow-y-auto">
          {/* Dashboard Header */}
          <header className="flex flex-col md:flex-row md:items-center md:justify-between mb-10 gap-6">
            <div>
              <h2 className="text-3xl font-extrabold tracking-tight mb-1">
                Store
              </h2>
              <p className="text-gray-400 text-base">
                Browse and purchase available proxies with your balance.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 items-center">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name..."
                className="bg-[#23293a] text-white px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                style={{ minWidth: 180 }}
              />
              <select
                value={filterCountry}
                onChange={(e) => setFilterCountry(e.target.value)}
                className="bg-[#23293a] text-white px-4 py-2 rounded-lg focus:outline-none border border-gray-700"
              >
                <option value="">All Countries</option>
                {countryOptions.map((country) => (
                  <option key={country} value={country}>
                    {country}
                  </option>
                ))}
              </select>
              <select
                value={filterCarrier}
                onChange={(e) => setFilterCarrier(e.target.value)}
                className="bg-[#23293a] text-white px-4 py-2 rounded-lg focus:outline-none border border-gray-700"
              >
                <option value="">All Carriers</option>
                {carrierOptions.map((carrier) => (
                  <option key={carrier} value={carrier}>
                    {carrier}
                  </option>
                ))}
              </select>
            </div>
          </header>
          {/* Products Grid */}
          <section className="w-full">
            {loading ? (
              <div className="text-gray-400 text-center py-20 text-xl font-semibold">
                Loading available proxies...
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="text-gray-400 text-center py-20 text-xl font-semibold">
                No proxies available for purchase.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 pb-16">
                {filteredProducts.map((product) => (
                  <div
                    key={product._id}
                    className={`relative rounded-3xl p-8 shadow-xl flex flex-col gap-5 border-2 transition-all duration-200 ${
                      product.highlighted
                        ? "border-[#bf3c1f] bg-[#23293a]"
                        : "border-[#23293a] bg-[#181d28]"
                    } hover:-translate-y-1 hover:shadow-2xl`}
                  >
                    {product.highlighted && (
                      <span className="absolute top-5 right-5 bg-[#bf3c1f] text-white text-xs px-3 py-1 rounded-full font-semibold uppercase shadow">
                        Most Popular
                      </span>
                    )}
                    <div className="flex flex-col items-start gap-1 mb-2">
                      <span className="text-2xl font-extrabold text-white truncate">
                        {product.name || "Proxy"}
                      </span>
                      <span className="text-gray-400 text-sm">
                        {product.country} &bull; {product.carrier}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2 text-xs text-gray-300 mb-2">
                      <span className="bg-[#23293a]/60 px-2 py-1 rounded-full">
                        Daily:{" "}
                        <span className="text-yellow-400 font-semibold ml-1">
                          ${product.pricing?.daily ?? "--"}
                        </span>
                      </span>
                      <span className="bg-[#23293a]/60 px-2 py-1 rounded-full">
                        Weekly:{" "}
                        <span className="text-yellow-400 font-semibold ml-1">
                          ${product.pricing?.weekly ?? "--"}
                        </span>
                      </span>
                      <span className="bg-[#23293a]/60 px-2 py-1 rounded-full">
                        Monthly:{" "}
                        <span className="text-yellow-400 font-semibold ml-1">
                          ${product.pricing?.monthly ?? "--"}
                        </span>
                      </span>
                    </div>
                    <div className="text-gray-300 mb-2 min-h-[24px]">
                      Number of Proxies available:{" "}
                      <span className="text-white ml-1">
                        {product.availablePorts}
                      </span>
                    </div>
                    <button
                      className={`w-full font-bold rounded-xl px-4 py-3 mt-auto transition-all text-white cursor-pointer ${
                        product.highlighted
                          ? "bg-[#bf3c1f] hover:bg-[#ff7043]"
                          : "bg-[#ff7043] hover:bg-[#bf3c1f]"
                      }`}
                      onClick={() =>
                        setBuyModal({ open: true, proxy: product })
                      }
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
      {/* Buy Modal */}
      {buyModal.open && buyModal.proxy && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-[#181d28] rounded-xl p-8 max-w-sm w-full border border-[#23293a] shadow-2xl">
            <h3 className="text-xl font-bold mb-4 text-yellow-400">
              Select Duration
            </h3>
            <div className="flex flex-col gap-3 mb-6">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="radio"
                  name="duration"
                  value="daily"
                  checked={selectedDuration === "daily"}
                  onChange={() => setSelectedDuration("daily")}
                  className="accent-yellow-500"
                />
                <span className="font-semibold">Day</span>
                <span className="ml-auto text-gray-400">
                  ${buyModal.proxy.pricing?.daily || buyModal.proxy.price || 10}
                </span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="radio"
                  name="duration"
                  value="weekly"
                  checked={selectedDuration === "weekly"}
                  onChange={() => setSelectedDuration("weekly")}
                  className="accent-yellow-500"
                />
                <span className="font-semibold">Week</span>
                <span className="ml-auto text-gray-400">
                  ${buyModal.proxy.pricing?.weekly || "--"}
                </span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="radio"
                  name="duration"
                  value="monthly"
                  checked={selectedDuration === "monthly"}
                  onChange={() => setSelectedDuration("monthly")}
                  className="accent-yellow-500"
                />
                <span className="font-semibold">Month</span>
                <span className="ml-auto text-gray-400">
                  ${buyModal.proxy.pricing?.monthly || "--"}
                </span>
              </label>
            </div>
            <div className="flex gap-4 justify-end">
              <button
                onClick={() => setBuyModal({ open: false, proxy: null })}
                className="bg-gray-700 text-white px-4 py-2 rounded"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmBuy}
                className="bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded font-bold"
                disabled={purchaseLoading}
              >
                {purchaseLoading ? (
                  <FiLoader className="animate-spin inline-block mr-2" />
                ) : null}
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Toast Notification */}
      {showToast && error && (
        <div className="fixed bottom-5 right-5 z-50 bg-red-600 text-white px-6 py-3 rounded-lg shadow-2xl animate-fade-in-out pointer-events-none min-w-[220px] flex items-center justify-center">
          {error}
        </div>
      )}
      {showToast && success && (
        <div className="fixed bottom-5 right-5 z-50 bg-green-600 text-white px-6 py-3 rounded-lg shadow-2xl animate-fade-in-out pointer-events-none min-w-[220px] flex items-center justify-center">
          {message}
        </div>
      )}
    </>
  );
}
