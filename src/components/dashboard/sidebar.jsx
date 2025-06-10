import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FiServer,
  FiCreditCard,
  FiBarChart2,
  FiLogOut,
  FiDatabase,
  FiEye,
  FiEyeOff,
  FiLoader,
  FiShoppingCart,
  FiUser,
} from "react-icons/fi";
import { getBalance } from "@/lib/api-clients/auth";
import { toast } from "sonner";

const menu = [
  { href: "/dashboard", label: "Dashboard", icon: <FiBarChart2 /> },
  { href: "/dashboard/proxies", label: "Proxies", icon: <FiServer /> },
  {
    href: "/dashboard/transactions",
    label: "Transactions",
    icon: <FiCreditCard />,
  },
  { href: "/dashboard/store", label: "Store", icon: <FiShoppingCart /> },
  { href: "/dashboard/account", label: "Account", icon: <FiUser /> },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [showBalance, setShowBalance] = useState(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("showBalance");
      return stored === null ? true : stored === "true";
    }
    return true;
  });
  const [balanceData, setBalanceData] = useState({
    balance: null,
    loading: true,
  });

  useEffect(() => {
    let intervalId;
    const fetchBalance = async () => {
      try {
        const data = await getBalance();
        console.log("data", data);
        setBalanceData({
          balance: Math.round(Number(data?.data?.balance)),
          loading: false,
        });
      } catch (error) {
        console.error("Failed to fetch balance:", error);
        setBalanceData({ balance: 0, loading: false });
      }
    };

    fetchBalance();
    intervalId = setInterval(fetchBalance, 10000); // Refresh every 10 seconds

    return () => clearInterval(intervalId);
  }, []);

  const handleLogout = async () => {
    try {
      // fetch klogout
      const resp = await fetch("/api/auth/logout", {
        method: "POST",
      });
      const data = await resp.json();
      if (!data.data) {
        toast.error(data.message || "Failed to logout");
        return;
      }
      window.location.href = "/login";
    } catch (e) {
      toast.error("Failed to logout");
    }
  };

  const toggleBalanceVisibility = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setShowBalance((prev) => {
      localStorage.setItem("showBalance", !prev);
      return !prev;
    });
  };

  useEffect(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("showBalance");
      if (stored !== null) {
        setShowBalance(stored === "true");
      }
    }
  }, []);

  return (
    <aside className="h-screen w-64 bg-gradient-to-b from-[#181d28] to-[#23293a] shadow-xl flex flex-col py-8 px-6 sticky top-0 z-30">
      <div className="mb-6 flex items-center gap-3">
        <span className="inline-block w-3 h-3 rounded-full bg-[#ff7043] animate-pulse"></span>
        <span className="text-2xl font-extrabold tracking-tight text-white">
          Proxy<span className="text-[#ff7043]">Dash</span>
        </span>
      </div>

      <Link
        href="/dashboard/transactions"
        className="mb-6 p-3 bg-[#23293a]/60 rounded-lg flex items-center justify-between hover:bg-[#23293a] transition-all"
      >
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-full bg-[#ff7043]/20">
            <FiDatabase className="text-lg text-[#ff7043]" />
          </div>
          <div>
            <p className="text-sm text-gray-400">Your Balance</p>
            {balanceData.loading ? (
              <div className="flex items-center gap-2">
                <FiLoader className="animate-spin text-white" size={14} />
                <span className="text-white">Loading...</span>
              </div>
            ) : (
              <p className="text-white font-semibold">
                {showBalance ? `$${balanceData.balance.toFixed(0)}` : "•••••"}
              </p>
            )}
          </div>
        </div>
        <button
          onClick={toggleBalanceVisibility}
          className="text-gray-400 hover:text-white p-1 rounded-full"
        >
          {showBalance ? <FiEyeOff size={18} /> : <FiEye size={18} />}
        </button>
      </Link>

      <nav className="flex flex-col gap-3 flex-1">
        {menu.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-4 px-4 py-3 rounded-xl font-semibold text-lg transition-all duration-200 hover:bg-[#23293a]/90 hover:text-[#ff7043] ${
              pathname === item.href
                ? "bg-[#23293a] text-[#ff7043] shadow-md"
                : "text-white"
            }`}
          >
            <span className="text-2xl">{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </nav>
      <button
        className="flex items-center cursor-pointer gap-4 px-4 py-3 rounded-xl font-semibold text-lg transition-all duration-200 hover:bg-[#23293a]/90 text-white mt-10"
        onClick={handleLogout}
      >
        <span className="text-2xl">
          <FiLogOut />
        </span>
        Logout
      </button>
    </aside>
  );
}
