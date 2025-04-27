import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FiServer, FiCreditCard, FiBarChart2, FiLogOut } from "react-icons/fi";
import { logout } from "@/lib/api-clients/auth";

const menu = [
  { href: "/dashboard", label: "Analytics", icon: <FiBarChart2 /> },
  { href: "/dashboard/proxies", label: "Proxies", icon: <FiServer /> },
  { href: "/dashboard/billing", label: "Billing", icon: <FiCreditCard /> },
];

export default function Sidebar() {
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
        <span className="text-2xl font-extrabold tracking-tight text-white">Proxy<span className="text-[#ff7043]">Dash</span></span>
      </div>
      <nav className="flex flex-col gap-3 flex-1">
        {menu.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-4 px-4 py-3 rounded-xl font-semibold text-lg transition-all duration-200 hover:bg-[#23293a]/90 hover:text-[#ff7043] ${pathname === item.href ? "bg-[#23293a] text-[#ff7043] shadow-md" : "text-white"}`}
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
