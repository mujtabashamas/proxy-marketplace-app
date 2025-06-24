"use client";
import React, { useEffect, useState, useMemo } from "react";
import AdminSidebar from "@/components/admin/AdminSidebar";
import { getAdminAnalytics } from "@/lib/api-clients/admin";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Line } from "react-chartjs-2";

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const formatCurrency = (amount) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

const UserSignupChart = ({ users }) => {
  const processUserData = () => {
    const monthlyData = {};
    const monthNames = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    const currentDate = new Date();
    const months = [];

    // Initialize last 6 months
    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(currentDate.getMonth() - i);
      const monthYear = `${monthNames[date.getMonth()]} ${date.getFullYear()}`;
      months.push(monthYear);
      monthlyData[monthYear] = 0;
    }

    // Count users per month
    users.forEach((user) => {
      const date = new Date(user.createdAt || user._id.getTimestamp());
      const monthYear = `${monthNames[date.getMonth()]} ${date.getFullYear()}`;
      if (monthlyData.hasOwnProperty(monthYear)) {
        monthlyData[monthYear]++;
      }
    });

    return {
      labels: months,
      data: months.map((month) => monthlyData[month] || 0),
    };
  };

  const { labels, data } = processUserData();

  const chartData = {
    labels,
    datasets: [
      {
        label: "New Users",
        data: data,
        borderColor: "#10B981",
        backgroundColor: "rgba(16, 185, 129, 0.1)",
        tension: 0.4,
        fill: true,
        pointBackgroundColor: "#10B981",
        pointBorderColor: "#fff",
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
      },
    ],
  };

  return (
    <div className="bg-[#1e2233] rounded-xl p-6 border border-[#2a3349] h-full">
      <h3 className="text-lg font-semibold text-white mb-4">User Signups</h3>
      <div className="h-64 w-full">
        <Line
          data={chartData}
          options={{
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { display: false },
              tooltip: {
                backgroundColor: "#1F2937",
                titleColor: "#F3F4F6",
                bodyColor: "#E5E7EB",
                borderColor: "#374151",
              },
            },
            scales: {
              x: {
                grid: { display: false },
                ticks: { color: "#9CA3AF" },
                border: { color: "#374151" },
              },
              y: {
                grid: { color: "#1F2937", borderDash: [5, 5] },
                ticks: { color: "#9CA3AF", stepSize: 1, precision: 0 },
                border: { color: "#374151" },
              },
            },
          }}
        />
      </div>
    </div>
  );
};

const TransactionChart = ({ transactions }) => {
  const processTransactionData = () => {
    const monthlyData = {};
    const monthNames = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    const currentDate = new Date();
    const months = [];

    // Initialize last 6 months
    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(currentDate.getMonth() - i);
      const monthYear = `${monthNames[date.getMonth()]} ${date.getFullYear()}`;
      months.push(monthYear);
      monthlyData[monthYear] = 0;
    }

    // Sum transaction amounts per month
    transactions.forEach((tx) => {
      if (tx.amount) {
        const date = new Date(tx.createdAt || tx._id.getTimestamp());
        const monthYear = `${
          monthNames[date.getMonth()]
        } ${date.getFullYear()}`;
        if (monthlyData.hasOwnProperty(monthYear)) {
          monthlyData[monthYear] += Math.abs(tx.amount);
        }
      }
    });

    return {
      labels: months,
      data: months.map((month) => monthlyData[month] || 0),
    };
  };

  const { labels, data } = processTransactionData();

  const chartData = {
    labels,
    datasets: [
      {
        label: "Revenue",
        data: data,
        borderColor: "#3B82F6",
        backgroundColor: "rgba(59, 130, 246, 0.1)",
        tension: 0.4,
        fill: true,
        pointBackgroundColor: "#3B82F6",
        pointBorderColor: "#fff",
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
      },
    ],
  };

  return (
    <div className="bg-[#1e2233] rounded-xl p-6 border border-[#2a3349] h-full">
      <h3 className="text-lg font-semibold text-white mb-4">Monthly Revenue</h3>
      <div className="h-64 w-full">
        <Line
          data={chartData}
          options={{
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { display: false },
              tooltip: {
                backgroundColor: "#1F2937",
                titleColor: "#F3F4F6",
                bodyColor: "#E5E7EB",
                borderColor: "#374151",
                callbacks: {
                  label: (context) => `$${context.raw.toFixed(2)}`,
                },
              },
            },
            scales: {
              x: {
                grid: { display: false },
                ticks: { color: "#9CA3AF" },
                border: { color: "#374151" },
              },
              y: {
                grid: { color: "#1F2937", borderDash: [5, 5] },
                ticks: {
                  color: "#9CA3AF",
                  callback: (value) => `$${value}`,
                },
                border: { color: "#374151" },
              },
            },
          }}
        />
      </div>
    </div>
  );
};

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [users, setUsers] = useState([]);
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    async function fetchAnalytics() {
      setLoading(true);
      setError(null);
      try {
        const data = await getAdminAnalytics();
        setAnalytics(data?.data.analyticsData || null);
        setUsers(data?.data.users || []);
        setTransactions([
          ...(data?.data.payments || []),
          ...(data?.data.transactions || []),
        ]);
      } catch (e) {
        setError("Failed to load analytics");
      } finally {
        setLoading(false);
      }
    }
    fetchAnalytics();
  }, []);

  return (
    <main className="flex-1 flex flex-col min-h-screen px-12 py-10 overflow-y-auto">
      <header className="flex items-center justify-between mb-10">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight mb-1">
            Dashboard Analytics
          </h2>
          <p className="text-gray-400 text-base">
            Overview of your proxy usage and Balance activity
          </p>
        </div>
      </header>
      <section className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
        {/* Analytics cards */}
        <div className="bg-[#1e2233] rounded-2xl p-6 shadow-lg flex flex-col gap-2 border border-[#23293a]">
          <span className="text-[#ff7043] font-bold text-lg">Users</span>
          <span className="text-3xl font-bold">
            {loading ? "--" : analytics?.totalUsers ?? "--"}
          </span>
          <span className="text-gray-400">Total Users</span>
        </div>
        <div className="bg-[#1e2233] rounded-2xl p-6 shadow-lg flex flex-col gap-2 border border-[#23293a]">
          <span className="text-[#ff7043] font-bold text-lg">Subscribed</span>
          <span className="text-3xl font-bold">
            {loading ? "--" : analytics?.subscribedUsers ?? "--"}
          </span>
          <span className="text-gray-400">Active Subscriptions</span>
        </div>
        <div className="bg-[#1e2233] rounded-2xl p-6 shadow-lg flex flex-col gap-2 border border-[#23293a]">
          <span className="text-[#ff7043] font-bold text-lg">Revenue</span>
          <span className="text-3xl font-bold">
            {loading
              ? "--"
              : analytics?.totalRevenue
              ? Number(analytics.totalRevenue)
              : "--"}
          </span>
          <span className="text-gray-400">Total Revenue</span>
        </div>
      </section>
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {loading ? (
          <div className="col-span-2 flex items-center justify-center h-64 bg-[#1e2233] rounded-xl border border-[#2a3349]">
            <span className="text-gray-400">Loading charts...</span>
          </div>
        ) : error ? (
          <div className="col-span-2 flex items-center justify-center h-64 bg-[#1e2233] rounded-xl border border-[#2a3349]">
            <span className="text-red-400">{error}</span>
          </div>
        ) : (
          <>
            <UserSignupChart users={users} />
            <TransactionChart transactions={transactions} />
          </>
        )}
      </section>

      {/* <section className="bg-[#1e2233] rounded-xl p-6 border border-[#2a3349]">
        <h3 className="text-lg font-semibold text-white mb-4">
          Recent Activity
        </h3>
        {loading ? (
          <div className="flex items-center justify-center h-32">
            <span className="text-gray-400">Loading recent activity...</span>
          </div>
        ) : error ? (
          <div className="text-red-400">{error}</div>
        ) : (
          <div className="space-y-4">
            {transactions.slice(0, 5).map((tx, index) => (
              <div
                key={tx._id || index}
                className="flex items-center justify-between p-3 bg-[#181d28] rounded-lg"
              >
                <div>
                  <div className="font-medium text-white">
                    {tx.type === "purchase"
                      ? "New Purchase"
                      : tx.type === "extend"
                      ? "Subscription Extended"
                      : "Credit " + tx.type}
                  </div>
                  <div className="text-sm text-gray-400">
                    {new Date(tx.createdAt).toLocaleString()}
                  </div>
                </div>
                <div className="font-semibold">
                  {tx.amount ? formatCurrency(tx.amount) : "--"}
                </div>
              </div>
            ))}
          </div>
        )}
      </section> */}
    </main>
  );
}
