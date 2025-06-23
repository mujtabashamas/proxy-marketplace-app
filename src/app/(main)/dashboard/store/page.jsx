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
  // Modal and purchase-related state (must be declared first)
  const [buyModal, setBuyModal] = useState({ open: false, proxy: null });
  // Modal and purchase-related state (must be declared first)

  const [showConfirmation, setShowConfirmation] = useState(false);
  const [extensionQuantity, setExtensionQuantity] = useState(1);
  const [proxyQuantity, setProxyQuantity] = useState(1);

  // Calculate total price for the modal
  const calculateTotalPrice = () => {
    if (!buyModal.proxy || !selectedDuration || !extensionQuantity) return 0;
    const basePrice =
      buyModal.proxy.product.productId?.pricing?.[selectedDuration] ||
      buyModal.proxy.product.pricing?.[selectedDuration] ||
      0;

    console.log("Total price:", basePrice * extensionQuantity * proxyQuantity);
    console.log("Base price:", basePrice);
    console.log("Extension quantity:", extensionQuantity);
    console.log("Proxy quantity:", proxyQuantity);
    return (basePrice * extensionQuantity * proxyQuantity).toFixed(2);
  };

  // Calculate new expiry date for the modal
  const calculateNewExpiryDate = () => {
    if (!buyModal.proxy || !selectedDuration || !extensionQuantity) return null;
    const currentExpiry = buyModal.proxy.expiry
      ? new Date(buyModal.proxy.expiry)
      : new Date();
    const newExpiry = new Date(currentExpiry);
    if (selectedDuration === "daily") {
      newExpiry.setDate(newExpiry.getDate() + extensionQuantity);
    } else if (selectedDuration === "weekly") {
      newExpiry.setDate(newExpiry.getDate() + extensionQuantity * 7);
    } else if (selectedDuration === "monthly") {
      newExpiry.setDate(newExpiry.getDate() + extensionQuantity * 30);
    }
    return newExpiry;
  };

  // Handler for proceeding to confirmation step
  const handleProceedToBuy = () => {
    if (!selectedDuration || extensionQuantity < 1) return;
    setShowConfirmation(true);
  };

  // Reset modal state when closed
  useEffect(() => {
    if (!buyModal.open) {
      setShowConfirmation(false);
      setExtensionQuantity(1);
    }
  }, [buyModal.open]);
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

  const [selectedDuration, setSelectedDuration] = useState("daily");

  // Step-by-step selection states
  const [selectedCountry, setSelectedCountry] = useState(null);
  const [selectedCarrier, setSelectedCarrier] = useState(null);
  const [search, setSearch] = useState("");

  // Sorting states
  const [sortBy, setSortBy] = useState("none"); // none, nameAsc, nameDesc, portsAsc, portsDesc

  // Legacy filter states (kept for compatibility)
  const [filterCountry, setFilterCountry] = useState("");
  const [filterCarrier, setFilterCarrier] = useState("");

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
        setBalance(parseInt(res.data.balance));
      })
      .catch((err) => setError(err.message));
  }, []);

  // Update filter states when step selection changes
  useEffect(() => {
    if (selectedCountry) {
      setFilterCountry(selectedCountry);
    } else {
      setFilterCountry("");
    }

    if (selectedCarrier) {
      setFilterCarrier(selectedCarrier);
    } else {
      setFilterCarrier("");
    }
  }, [selectedCountry, selectedCarrier]);

  // Filtering and searching logic
  const filteredProducts = products
    .filter((product) => {
      const matchesCountry = selectedCountry
        ? product.product.country === selectedCountry
        : true;
      const matchesCarrier = selectedCarrier
        ? product.product.carrier === selectedCarrier
        : true;
      const matchesSearch = search
        ? product.product.name?.toLowerCase().includes(search.toLowerCase())
        : true;
      return matchesCountry && matchesCarrier && matchesSearch;
    })
    .sort((a, b) => {
      // Sort by name or available ports based on sortBy value
      if (sortBy === "nameAsc") {
        return (a.product.name || "").localeCompare(b.product.name || "");
      } else if (sortBy === "nameDesc") {
        return (b.product.name || "").localeCompare(a.product.name || "");
      } else if (sortBy === "portsAsc") {
        return (a.availableModems || 0) - (b.availableModems || 0);
      } else if (sortBy === "portsDesc") {
        return (b.availableModems || 0) - (a.availableModems || 0);
      }
      // Default: no sorting (maintain original order)
      return 0;
    });

  // Get available countries (limit to USA and UK as specified)
  const availableCountries = [
    ...new Set(
      products
        .map((p) => p.product.country)
        .filter(
          (country) =>
            country === "USA" ||
            country === "United Kingdom" ||
            country === "UK"
        )
    ),
  ];

  // Get available carriers for the selected country
  const availableCarriers = selectedCountry
    ? [
        ...new Set(
          products
            .filter((p) => p.product.country === selectedCountry)
            .map((p) => p.product.carrier)
            .filter(Boolean)
        ),
      ]
    : [];

  // Unique country/carrier lists from allProducts
  const countryOptions = [
    ...new Set(allProducts.map((p) => p.product.country).filter(Boolean)),
  ];
  const carrierOptions = [
    ...new Set(allProducts.map((p) => p.product.carrier).filter(Boolean)),
  ];

  const handleConfirmBuy = async () => {
    if (!buyModal.proxy) return;
    setPurchaseLoadingId(buyModal.proxy._id);
    setPurchaseLoading(true);
    try {
      const res = await purchaseDigitalProduct(
        buyModal.proxy.product._id,
        selectedDuration,
        extensionQuantity,
        proxyQuantity
      );
      setSelectedDuration("daily");
      setShowConfirmation(false);
      setBuyModal({ open: false, proxy: null });
      setExtensionQuantity(1);
      setProxyQuantity(1);
      if (res.error) throw new Error(res.message);
      setPurchaseLoading(false);
      setMessage(res.message);
      setSuccess(true);
      setShowToast(true);
      setTimeout(() => setShowToast(false), 2000);

      getProducts()
        .then((res) => {
          if (res.error) throw new Error(res.message);
          setProducts(res.data || []);
          setAllProducts(res.data || []);
        })
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false));

      // setProducts((prev) =>
      //   prev.map((p) =>
      //     p._id === res.data.product._id
      //       ? { ...p, availablePorts: res.data.product.availablePorts }
      //       : p
      //   )
      // );
      // setAllProducts((prev) =>
      //   prev.map((p) =>
      //     p._id === res.data.product._id
      //       ? { ...p, availablePorts: res.data.product.availablePorts }
      //       : p
      //   )
      // );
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
            <div className="flex items-center gap-3">
              {selectedCountry && (
                <button
                  onClick={() => {
                    setSelectedCountry(null);
                    setSelectedCarrier(null);
                  }}
                  className="bg-[#23293a] text-white px-4 py-2 rounded-lg hover:bg-[#2a3349] transition-colors"
                >
                  Back to Countries
                </button>
              )}
            </div>
          </header>

          {/* Main Content */}
          <section className="w-full">
            {loading ? (
              <div className="text-gray-400 text-center py-20 text-xl font-semibold">
                Loading available proxies...
              </div>
            ) : products.length === 0 ? (
              <div className="text-gray-400 text-center py-20 text-xl font-semibold">
                No proxies available for purchase.
              </div>
            ) : (
              <div className="pb-16">
                {/* Step 1: Country Selection */}
                {(!selectedCountry || selectedCountry) && (
                  <div className="pb-4">
                    <h3 className="text-xl font-bold text-white mb-6">
                      Select a Country
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      {availableCountries.map((country) => {
                        const countryCode =
                          country === "USA" || country === "United States"
                            ? "us"
                            : country === "United Kingdom" || country === "UK"
                            ? "gb"
                            : "other";

                        return (
                          <div
                            key={country}
                            className={`bg-[#23293a] border rounded-xl p-6 cursor-pointer transition-colors ${
                              selectedCountry === country
                                ? "border-yellow-400 bg-[#2a3349]"
                                : "border-[#2a3349] hover:bg-[#2a3349]"
                            }`}
                            onClick={() => {
                              setSelectedCountry(country);
                              setSelectedCarrier(null);
                            }}
                          >
                            <div className="flex items-center gap-4">
                              <div className="w-24 h-16 rounded-lg overflow-hidden flex-shrink-0 bg-[#181d28] border border-gray-700 shadow-sm">
                                <img
                                  src={`https://flagcdn.com/w320/${countryCode}.png`}
                                  alt={`${country} Flag`}
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    e.target.onerror = null;
                                    e.target.src = `https://flagcdn.com/w320/${countryCode}.png`; // Try one more time with original source
                                    setTimeout(() => {
                                      if (e.target.naturalWidth === 0) {
                                        e.target.src = `https://www.countryflags.io/${countryCode}/flat/256.png`;
                                      }
                                    }, 100);
                                  }}
                                />
                              </div>
                              <div>
                                <h4 className="text-xl font-bold text-white">
                                  {country}
                                </h4>
                                <p className="text-gray-400">
                                  {
                                    products.filter(
                                      (p) => p.product.country === country
                                    ).length
                                  }{" "}
                                  Products available
                                </p>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Step 2: Carrier Selection */}
                {selectedCountry && (!selectedCarrier || selectedCarrier) && (
                  <>
                    <div className="h-1 bg-gray-500 my-8"></div>
                    <div className="pb-4">
                      <h3 className="text-xl font-bold text-white mb-2">
                        {selectedCountry}
                      </h3>
                      <p className="text-gray-400 mb-6">Select a carrier</p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                        {availableCarriers.map((carrier) => (
                          <div
                            key={carrier}
                            className={`bg-[#23293a] border rounded-lg p-4 cursor-pointer transition-colors ${
                              selectedCarrier === carrier
                                ? "border-yellow-400 bg-[#2a3349]"
                                : "border-[#2a3349] hover:bg-[#2a3349]"
                            }`}
                            onClick={() => setSelectedCarrier(carrier)}
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full overflow-hidden flex items-center justify-center bg-[#181d28] border border-gray-700">
                                {carrier === "Verizon" && (
                                  <img
                                    src="https://logo.clearbit.com/verizon.com"
                                    alt="Verizon Logo"
                                    className="w-8 h-8 object-contain"
                                    onError={(e) => {
                                      e.target.onerror = null;
                                      e.target.src =
                                        "https://via.placeholder.com/40?text=V";
                                    }}
                                  />
                                )}
                                {carrier === "AT&T" && (
                                  <img
                                    src="https://logo.clearbit.com/att.com"
                                    alt="AT&T Logo"
                                    className="w-8 h-8 object-contain"
                                    onError={(e) => {
                                      e.target.onerror = null;
                                      e.target.src =
                                        "https://via.placeholder.com/40?text=A";
                                    }}
                                  />
                                )}
                                {!["Verizon", "AT&T"].includes(carrier) && (
                                  <span className="text-lg font-bold text-white">
                                    {carrier.charAt(0)}
                                  </span>
                                )}
                              </div>
                              <h4 className="text-lg font-semibold text-white">
                                {carrier}
                              </h4>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {/* Step 3: Products Table */}
                {selectedCountry && selectedCarrier && (
                  <div>
                    <div className="h-1 bg-gray-500 my-8"></div>
                    <div className="flex items-center justify-between mb-6">
                      <div>
                        <h3 className="text-xl font-bold text-white mb-1">
                          {selectedCountry} - {selectedCarrier} Proxies
                        </h3>
                        <p className="text-gray-400">
                          {filteredProducts.length} products available
                        </p>
                      </div>

                      <div className="flex gap-3">
                        <input
                          type="text"
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                          placeholder="Search products..."
                          className="bg-[#23293a] text-white px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ff7043]"
                        />
                        <div className="relative">
                          <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                            className="bg-[#23293a] text-white px-4 py-2 rounded-lg focus:outline-none border border-[#2a3349] appearance-none pr-10"
                          >
                            <option value="none">Sort by</option>
                            <option value="nameAsc">Name (A-Z) ↑</option>
                            <option value="nameDesc">Name (Z-A) ↓</option>
                            <option value="portsAsc">Available Ports ↑</option>
                            <option value="portsDesc">Available Ports ↓</option>
                          </select>
                          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
                            <svg
                              className="w-4 h-4"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M19 9l-7 7-7-7"
                              ></path>
                            </svg>
                          </div>
                        </div>
                        <button
                          onClick={() => setSelectedCarrier(null)}
                          className="bg-[#23293a] text-white px-4 py-2 rounded-lg hover:bg-[#2a3349] transition-colors"
                        >
                          Back to Carriers
                        </button>
                      </div>
                    </div>

                    {/* Products Table */}
                    <div className="bg-[#23293a]/50 rounded-xl overflow-hidden border border-[#2a3349]">
                      <table className="w-full">
                        <thead>
                          <tr className="bg-[#181d28]">
                            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-400">
                              Product
                            </th>
                            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-400">
                              Available
                            </th>
                            <th className="px-4 py-3 text-center text-sm font-semibold text-gray-400">
                              Daily
                            </th>
                            <th className="px-4 py-3 text-center text-sm font-semibold text-gray-400">
                              Weekly
                            </th>
                            <th className="px-4 py-3 text-center text-sm font-semibold text-gray-400">
                              Monthly
                            </th>
                            <th className="px-4 py-3 text-right text-sm font-semibold text-gray-400">
                              Action
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#2a3349]">
                          {filteredProducts.length === 0 ? (
                            <tr>
                              <td
                                colSpan="6"
                                className="px-4 py-6 text-center text-gray-400"
                              >
                                No products found matching your search.
                              </td>
                            </tr>
                          ) : (
                            filteredProducts.map((product) => (
                              <tr
                                key={product.product._id}
                                className={`hover:bg-[#2a3349] transition-colors ${
                                  product.highlighted ? "bg-[#2a3349]/50" : ""
                                }`}
                              >
                                <td className="px-4 py-3">
                                  <div className="flex items-center gap-2">
                                    {product.highlighted && (
                                      <span className="bg-[#bf3c1f] text-white text-xs px-2 py-0.5 rounded-full font-semibold uppercase">
                                        Popular
                                      </span>
                                    )}
                                    <span className="font-medium text-white">
                                      {product.product.name || "Proxy"}
                                    </span>
                                  </div>
                                </td>
                                <td className="px-4 py-3 text-gray-300">
                                  {product.availableModems || 0}
                                </td>
                                <td className="px-4 py-3 text-center">
                                  <span className="text-yellow-400 font-semibold">
                                    ${product.product.pricing?.daily ?? "--"}
                                  </span>
                                </td>
                                <td className="px-4 py-3 text-center">
                                  <span className="text-yellow-400 font-semibold">
                                    ${product.product.pricing?.weekly ?? "--"}
                                  </span>
                                </td>
                                <td className="px-4 py-3 text-center">
                                  <span className="text-yellow-400 font-semibold">
                                    ${product.product.pricing?.monthly ?? "--"}
                                  </span>
                                </td>
                                <td className="px-4 py-3 text-right">
                                  <button
                                    className={`px-4 py-2 rounded-lg font-semibold text-sm text-white ${
                                      product.highlighted
                                        ? "bg-[#bf3c1f] hover:bg-[#ff7043]"
                                        : "bg-[#ff7043] hover:bg-[#bf3c1f]"
                                    } transition-colors ${
                                      product.availableModems === 0
                                        ? "opacity-50 cursor-not-allowed"
                                        : ""
                                    }`}
                                    onClick={() =>
                                      setBuyModal({
                                        open: true,
                                        proxy: product,
                                      })
                                    }
                                    disabled={product.availableModems === 0}
                                  >
                                    Buy
                                  </button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>
        </main>
        <a
          href="https://t.me/your_channel"
          target="_blank"
          rel="noopener noreferrer"
          className="fixed bottom-4 right-4 bg-[#0088cc] text-white p-2 rounded-full shadow-lg hover:bg-[#0077b5] transition-colors"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="lucide lucide-message-circle"
          >
            <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
          </svg>
        </a>
      </div>
      {/* Buy Modal */}
      {buyModal.open && buyModal.proxy.product && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-[#181d28] rounded-xl p-8 max-w-md w-full border border-[#23293a] shadow-2xl">
            {!showConfirmation ? (
              <>
                <h3 className="text-xl font-bold mb-4 text-yellow-400">
                  Purchase Subscription
                </h3>
                <div className="flex flex-col gap-5 mb-6">
                  <div>
                    <p className="text-gray-300 mb-2">Select Duration Type:</p>
                    <div className="flex flex-col gap-3">
                      <label className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="radio"
                          name="duration"
                          value="daily"
                          checked={selectedDuration === "daily"}
                          onChange={() => setSelectedDuration("daily")}
                          className="accent-yellow-500"
                        />
                        <span className="font-semibold">Day(s)</span>
                        <span className="ml-auto text-gray-400">
                          ${buyModal.proxy.product?.pricing?.daily || "--"}/day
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
                        <span className="font-semibold">Week(s)</span>
                        <span className="ml-auto text-gray-400">
                          ${buyModal.proxy.product?.pricing?.weekly || "--"}
                          /week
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
                        <span className="font-semibold">Month(s)</span>
                        <span className="ml-auto text-gray-400">
                          ${buyModal.proxy.product?.pricing?.monthly || "--"}
                          /month
                        </span>
                      </label>
                    </div>
                  </div>

                  {selectedDuration && (
                    <div>
                      <p className="text-gray-300 mb-2">Quantity:</p>
                      <div className="flex items-center">
                        <button
                          onClick={() =>
                            extensionQuantity > 1 &&
                            setExtensionQuantity(extensionQuantity - 1)
                          }
                          className="bg-gray-700 hover:bg-gray-600 text-white px-3 py-1 rounded-l-md"
                          type="button"
                        >
                          -
                        </button>
                        <input
                          type="number"
                          min="1"
                          value={extensionQuantity}
                          onChange={(e) =>
                            setExtensionQuantity(
                              Math.max(1, parseInt(e.target.value) || 1)
                            )
                          }
                          className="bg-[#23293a] border-none text-center w-16 py-1 text-white"
                        />
                        <button
                          onClick={() =>
                            setExtensionQuantity(extensionQuantity + 1)
                          }
                          className="bg-gray-700 hover:bg-gray-600 text-white px-3 py-1 rounded-r-md"
                          type="button"
                        >
                          +
                        </button>
                        <div className="ml-4 text-gray-300">
                          {selectedDuration === "daily" &&
                            `${extensionQuantity} day${
                              extensionQuantity > 1 ? "s" : ""
                            }`}
                          {selectedDuration === "weekly" &&
                            `${extensionQuantity} week${
                              extensionQuantity > 1 ? "s" : ""
                            } (${extensionQuantity * 7} days)`}
                          {selectedDuration === "monthly" &&
                            `${extensionQuantity} month${
                              extensionQuantity > 1 ? "s" : ""
                            } (${extensionQuantity * 30} days)`}
                        </div>
                      </div>
                    </div>
                  )}

                  {proxyQuantity && (
                    <div>
                      <p className="text-gray-300 mb-2">Number of proxies:</p>
                      <div className="flex items-center">
                        <button
                          onClick={() =>
                            proxyQuantity > 1 &&
                            setProxyQuantity(proxyQuantity - 1)
                          }
                          className="bg-gray-700 hover:bg-gray-600 text-white px-3 py-1 rounded-l-md"
                          type="button"
                        >
                          -
                        </button>
                        <input
                          type="number"
                          min="1"
                          value={proxyQuantity}
                          onChange={(e) =>
                            setProxyQuantity(
                              Math.max(1, parseInt(e.target.value) || 1)
                            )
                          }
                          max={buyModal.proxy.availableModems}
                          className="bg-[#23293a] border-none text-center w-16 py-1 text-white"
                        />
                        <button
                          onClick={() =>
                            proxyQuantity < buyModal.proxy.availableModems &&
                            setProxyQuantity(proxyQuantity + 1)
                          }
                          className="bg-gray-700 hover:bg-gray-600 text-white px-3 py-1 rounded-r-md"
                          type="button"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  )}
                </div>
                <div className="flex gap-4 justify-end">
                  <button
                    onClick={() => setBuyModal({ open: false, proxy: null })}
                    className="bg-gray-700 text-white px-4 py-2 rounded"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleProceedToBuy}
                    className="bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded font-bold"
                    disabled={!selectedDuration}
                  >
                    Proceed
                  </button>
                </div>
              </>
            ) : (
              <>
                <h3 className="text-xl font-bold mb-4 text-yellow-400">
                  Confirm Extension
                </h3>
                <div className="bg-[#23293a]/50 rounded-lg p-4 mb-6">
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-300">Proxy:</span>
                    <span className="font-semibold text-white">
                      {buyModal.proxy.name}
                    </span>
                  </div>
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-300">Current Expiry:</span>
                    <span className="font-semibold text-white">
                      {buyModal.proxy.expiry
                        ? new Date(buyModal.proxy.expiry).toLocaleDateString()
                        : "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-300">Extension:</span>
                    <span className="font-semibold text-white">
                      {selectedDuration === "daily" &&
                        `${extensionQuantity} day${
                          extensionQuantity > 1 ? "s" : ""
                        }`}
                      {selectedDuration === "weekly" &&
                        `${extensionQuantity} week${
                          extensionQuantity > 1 ? "s" : ""
                        } (${extensionQuantity * 7} days)`}
                      {selectedDuration === "monthly" &&
                        `${extensionQuantity} month${
                          extensionQuantity > 1 ? "s" : ""
                        } (${extensionQuantity * 30} days)`}
                    </span>
                  </div>
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-300">New Expiry:</span>
                    <span className="font-semibold text-green-400">
                      {calculateNewExpiryDate()?.toLocaleDateString() || "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-300">Number of proxies:</span>
                    <span className="font-semibold text-white">
                      {proxyQuantity}
                    </span>
                  </div>

                  <div className="flex justify-between pt-2 border-t border-gray-700 mt-2">
                    <span className="text-gray-300">Total Price:</span>
                    <span className="font-bold text-yellow-400">
                      ${calculateTotalPrice()}
                    </span>
                  </div>
                </div>
                <div className="flex gap-4 justify-end">
                  <button
                    onClick={() => setShowConfirmation(false)}
                    className="bg-gray-700 text-white px-4 py-2 rounded"
                  >
                    Back
                  </button>
                  <button
                    onClick={handleConfirmBuy}
                    className="bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded font-bold"
                    disabled={purchaseLoading}
                  >
                    {purchaseLoading ? (
                      <FiLoader className="animate-spin inline-block mr-2" />
                    ) : null}
                    Confirm Purchase
                  </button>
                </div>
              </>
            )}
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
