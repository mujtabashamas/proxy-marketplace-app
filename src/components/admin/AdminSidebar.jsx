import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FiBarChart2,
  FiUsers,
  FiCreditCard,
  FiRepeat,
  FiLogOut,
  FiServer,
  FiWifi,
  FiSettings,
  FiGlobe,
  FiShoppingCart,
  FiFolder,
} from "react-icons/fi";
import { logout } from "@/lib/api-clients/auth";

const adminMenu = [
  { href: "/admin", label: "Analytics", icon: <FiBarChart2 /> },
  { href: "/admin/users", label: "Users", icon: <FiUsers /> },
  { href: "/admin/payments", label: "Payments", icon: <FiCreditCard /> },
  { href: "/admin/transaction", label: "Transactions", icon: <FiFolder /> },
  { href: "/admin/transfers", label: "Transfers", icon: <FiRepeat /> },
  { href: "/admin/servers", label: "Servers", icon: <FiServer /> },
  { href: "/admin/modems", label: "Modems", icon: <FiWifi /> },
  { href: "/admin/ports", label: "Ports", icon: <FiGlobe /> },
  { href: "/admin/store", label: "Store", icon: <FiShoppingCart /> },
  { href: "/admin/settings", label: "Settings", icon: <FiSettings /> },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const handleLogout = async () => {
    try {
      await logout();
    } catch (e) {}
    window.location.href = "/login";
  };
  return (
    <aside className="h-screen w-64 bg-gradient-to-b from-[#181d28] to-[#23293a] shadow-xl flex flex-col py-8 px-6 sticky top-0 z-30">
      <div className="mb-10 flex items-center gap-3">
        <span className="inline-block w-3 h-3 rounded-full bg-[#ff7043] animate-pulse"></span>
        <span className="text-2xl font-extrabold tracking-tight text-white">
          Admin<span className="text-[#ff7043]">Panel</span>
        </span>
      </div>
      <nav className="flex flex-col gap-3 flex-1">
        {adminMenu.map((item) => (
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
