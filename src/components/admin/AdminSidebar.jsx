"use client";
import React, { useState, useEffect } from "react";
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
  FiDollarSign,
} from "react-icons/fi";
import { logout } from "@/lib/api-clients/auth";
import { toast } from "sonner";

const adminMenu = [
  { href: "/admin", label: "Analytics", icon: <FiBarChart2 /> },
  { href: "/admin/users", label: "Users", icon: <FiUsers /> },
  { href: "/admin/payments", label: "Payments", icon: <FiCreditCard /> },
  { href: "/admin/transaction", label: "Transactions", icon: <FiFolder /> },
  { href: "/admin/adjustments", label: "Adjustments", icon: <FiDollarSign /> },
  // { href: "/admin/transfers", label: "Transfers", icon: <FiRepeat /> },
  { href: "/admin/servers", label: "Servers", icon: <FiServer /> },
  { href: "/admin/modems", label: "Modems", icon: <FiWifi /> },
  { href: "/admin/ports", label: "Ports", icon: <FiGlobe /> },
  { href: "/admin/store", label: "Store", icon: <FiShoppingCart /> },
  // { href: "/admin/settings", label: "Settings", icon: <FiSettings /> },
];

export default function AdminSidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const mql = window.matchMedia("(min-width: 640px)");
    const handler = (e) => {
      if (e.matches) setIsSidebarOpen(true);
    };
    mql.addEventListener("change", handler);
    if (mql.matches) setIsSidebarOpen(true); // first mount
    return () => mql.removeEventListener("change", handler);
  }, []);

  useEffect(() => {
    if (isSidebarOpen && window.innerWidth < 640) {
      document.body.classList.add("overflow-hidden");
    } else {
      document.body.classList.remove("overflow-hidden");
    }
    return () => document.body.classList.remove("overflow-hidden");
  }, [isSidebarOpen]);

  const toggleCollapse = () => setIsCollapsed((p) => !p);

  const closeMobileSidebar = () => {
    if (window.innerWidth < 640) setIsSidebarOpen(false);
    document.body.classList.remove("overflow-hidden");
  };

  const openMobileSidebar = () => {
    setIsSidebarOpen(true);
    document.body.classList.add("overflow-hidden");
  };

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

  return (
    <aside
      className={`fixed inset-y-0 left-0 h-screen bg-gradient-to-b from-[#181d28] to-[#23293a] shadow-xl flex flex-col py-8 px-4 sticky top-0 z-30 transform transition-all duration-200 ease-in-out
    ${
      isSidebarOpen ? "translate-x-0" : "-translate-x-full"
    } sm:translate-x-0 sm:relative
    ${isCollapsed ? "w-20" : "w-56 sm:w-64"}
    `}
    >
      <div
        className={`relative mb-10 flex items-center gap-3 transition-all duration-300 w-full ${
          isCollapsed && "justify-center"
        }`}
      >
        <button
          onClick={toggleCollapse}
          aria-label="Collapse sidebar"
          className="z-10 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold transition-all duration-300 ease-in-out border border-white/20 hover:scale-110 hover:shadow-lg backdrop-blur-sm group"
          style={{ boxShadow: "0 2px 8px 0 rgba(0, 0, 0, 0.15)" }}
        >
          {/* Left arrow for collapse */}
          {isCollapsed ? (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              color="#ff7043"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="transform transition-transform duration-300 group-hover:translate-x-0.5 font-bold"
            >
              <polyline points="9 18 15 12 9 6" />
            </svg>
          ) : (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              color="#ff7043"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="transform transition-transform duration-300 group-hover:-translate-x-0.5 font-bold"
            >
              <polyline points="15 18 9 12 15 6" />
            </svg>
          )}
        </button>
        {/* <span className={`inline-block w-3 h-3 rounded-full bg-[#ff7043] animate-pulse ml-3 ${isCollapsed ? 'hidden' : 'block'}`}></span> */}
        <span
          className={`transition-all duration-200 text-2xl font-extrabold tracking-tight text-white ml-2 ${
            isCollapsed ? "hidden" : "block"
          }`}
        >
          Admin<span className="text-[#ff7043]">Panel</span>
        </span>
      </div>

      <nav className="flex flex-col gap-3 flex-1 overflow-y-auto">
        {adminMenu.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`
                flex items-center gap-4 py-3 rounded-xl font-semibold text-lg w-full transition-all duration-200
                ${isCollapsed ? "justify-center px-6" : "px-4"} 
                ${
                  isActive
                    ? "bg-[#23293a] text-[#ff7043] shadow-md rounded-full px-6"
                    : "text-white"
                }
                hover:bg-[#23293a]/90 hover:text-[#ff7043]

              `}
              style={{ minHeight: "48px" }}
            >
              <span className="text-2xl">{item.icon}</span>
              {!isCollapsed && item.label}
            </Link>
          );
        })}
      </nav>
      <button
        className={`flex items-center cursor-pointer gap-4 py-3 rounded-xl font-semibold text-lg transition-all duration-200 hover:bg-[#23293a]/90 text-white mt-10 ${
          isCollapsed ? "px-0" : "px-4"
        }`}
        onClick={handleLogout}
      >
        <span className="text-2xl">
          <FiLogOut />
        </span>
        {!isCollapsed && "Logout"}
      </button>
    </aside>
  );
}
