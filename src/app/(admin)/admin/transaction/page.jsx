"use client";

import { useState, useEffect } from "react";
import AdminSidebar from "@/components/admin/AdminSidebar";
import { getAdminTransactions } from "@/lib/api-clients/admin";

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    status: "",
    type: "",
    page: 1,
    limit: 20,
  });
  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 1,
  });

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.totalPages) {
      setFilters((prev) => ({
        ...prev,
        page: newPage,
      }));
    }
  };

  const handleLimitChange = (newLimit) => {
    setFilters((prev) => ({
      ...prev,
      limit: newLimit,
      page: 1, // Reset to first page when changing limit
    }));
  };

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const query = new URLSearchParams();
      if (filters.status) query.append("status", filters.status);
      if (filters.type) query.append("type", filters.type);
      query.append("page", filters.page);
      query.append("limit", filters.limit);

      const response = await getAdminTransactions(query.toString());

      if (response?.success) {
        setTransactions(response.data);
        setPagination({
          total: response.pagination?.total || 0,
          totalPages: response.pagination?.totalPages || 1,
          page: response.pagination?.page || 1,
          limit: response.pagination?.limit || filters.limit,
        });
      }
    } catch (error) {
      console.error("Error fetching transactions:", error);
      // Don't reset the data on error - keep showing what we have
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [filters.page, filters.limit, filters.status, filters.type]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({
      ...prev,
      [name]: value,
      page: 1, // Reset to first page when filters change
    }));
  };

  const handleTypeChange = (e) => {
    const { value } = e.target;
    setFilters((prev) => ({
      ...prev,
      type: value,
      page: 1,
    }));
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleString();
  };

  const getStatusBadge = (status) => {
    let bgColor = "bg-gray-100";
    let textColor = "text-gray-800";

    switch (status?.toLowerCase()) {
      case "success":
        bgColor = "bg-green-100";
        textColor = "text-green-800";
        break;
      case "failed":
        bgColor = "bg-red-100";
        textColor = "text-red-800";
        break;
      case "pending":
        bgColor = "bg-yellow-100";
        textColor = "text-yellow-800";
        break;
    }

    return (
      <span
        className={`px-2 py-1 text-xs font-medium rounded-full ${bgColor} ${textColor}`}
      >
        {status?.charAt(0).toUpperCase() + status?.slice(1) || "N/A"}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex h-screen w-screen bg-gradient-to-br from-[#181d28] to-[#23293a] text-white overflow-hidden">
        <AdminSidebar />
        <main className="flex-1 flex flex-col min-h-screen px-12 py-10 overflow-y-auto">
          <div className="flex justify-center items-center h-full">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#ff7043]"></div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-screen bg-gradient-to-br from-[#181d28] to-[#23293a] text-white overflow-hidden">
      <AdminSidebar />
      <main className="flex-1 flex flex-col min-h-screen px-12 py-10 overflow-y-auto">
        <div className="mb-6">
          <h2 className="text-3xl font-extrabold tracking-tight mb-1">
            Transactions
          </h2>
          <p className="text-gray-400 text-base">
            View and manage all transactions
          </p>
        </div>

        {/* Filters */}
        <div className="bg-[#181d28]/70 rounded-lg p-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-[#181d28]/70 rounded-lg p-4">
              <label className="text-sm font-medium text-white mb-1">
                Items per page
              </label>
              <select
                name="limit"
                value={filters.limit}
                onChange={(e) => handleLimitChange(Number(e.target.value))}
                className="bg-[#181d28]/70 w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#ff7043] focus:border-transparent"
              >
                <option value="10">10 per page</option>
                <option value="20">20 per page</option>
                <option value="30">30 per page</option>
                <option value="50">50 per page</option>
              </select>
            </div>
            {/* <div className="bg-[#181d28]/70 rounded-lg p-4">
              <label className="text-sm font-medium text-white mb-1">
                Status
              </label>
              <select
                name="status"
                value={filters.status}
                onChange={handleFilterChange}
                className="bg-[#181d28]/70 w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#ff7043] focus:border-transparent"
              >
                <option value="">All Status</option>
                <option value="success">Success</option>
                <option value="failed">Failed</option>
                <option value="pending">Pending</option>
              </select>
            </div> */}
            <div className="bg-[#181d28]/70 rounded-lg p-4">
              <label className="text-sm font-medium text-white mb-1">
                Type
              </label>
              <select
                name="type"
                value={filters.type}
                onChange={handleTypeChange}
                className="bg-[#181d28]/70 w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#ff7043] focus:border-transparent"
              >
                <option value="">All Types</option>
                <option value="purchase">Purchase</option>
                <option value="extend">Extend</option>
                <option value="refund">Refund</option>
                <option value="Credit Added">Credit Added</option>
                <option value="Credit Removed">Credit Removed</option>
              </select>
            </div>
          </div>
        </div>

        {/* Transactions Table */}
        <div className="bg-[#181d28]/70 rounded-lg shadow sm:rounded-lg">
          <div className="overflow-x-auto">
            <table className="bg-[#181d28]/70 min-w-full divide-y divide-[#23293a]">
              <thead className="bg-[#23293a]">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    User
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#23293a]">
                {transactions.map((tx) => (
                  <tr key={tx._id} className="hover:bg-[#23293a]">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-white">
                        {tx.userId?.fullName || "N/A"}
                      </div>
                      <div className="text-sm text-gray-400">
                        {tx.userId?.email || ""}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-white">
                        {tx.type || "N/A"}
                      </div>
                      {tx.productId && (
                        <div className="text-sm text-white">
                          {tx.productId.name || "Product"}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-white">
                        ${(tx.amount && !isNaN(tx.amount) ? tx.amount.toFixed(2) : "0.00")}
                      </div>
                      <div className="text-sm text-white">
                        {tx.currency || "USD"}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(tx.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-white">
                      {formatDate(tx.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="bg-[#181d28]/70 px-4 py-3 flex items-center justify-between border-t border-[#23293a] sm:px-6">
            <div className="flex-1 flex justify-between sm:hidden">
              <button
                onClick={() => handlePageChange(pagination.page - 1)}
                disabled={pagination.page === 1}
                className="relative inline-flex items-center px-4 py-2 border border-[#23293a] text-sm font-medium rounded-md text-gray-400 bg-white hover:bg-gray-50 disabled:opacity-50"
              >
                Previous
              </button>
              <button
                onClick={() => handlePageChange(pagination.page + 1)}
                disabled={pagination.page === pagination.totalPages}
                className="ml-3 relative inline-flex items-center px-4 py-2 border border-[#23293a] text-sm font-medium rounded-md text-gray-400 bg-white hover:bg-gray-50 disabled:opacity-50"
              >
                Next
              </button>
            </div>
            <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-gray-400">
                  Showing{" "}
                  <span className="font-medium">
                    {Math.min(
                      pagination.page * pagination.limit,
                      pagination.total
                    )}
                  </span>{" "}
                  of <span className="font-medium">{pagination.total}</span>{" "}
                  results
                </p>
              </div>
              <div>
                <nav
                  className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px"
                  aria-label="Pagination"
                >
                  <button
                    onClick={() => handlePageChange(pagination.page - 1)}
                    disabled={pagination.page === 1}
                    className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-[#23293a] bg-white text-sm font-medium text-gray-400 hover:bg-gray-50 focus:z-10 focus:outline-none focus:ring-1 focus:ring-[#ff7043] focus:border-[#ff7043] disabled:opacity-50"
                  >
                    <span className="sr-only">Previous</span>
                    <svg
                      className="h-5 w-5"
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </button>
                  {Array.from(
                    { length: Math.min(5, pagination.totalPages) },
                    (_, i) => {
                      let pageNum;
                      if (pagination.totalPages <= 5) {
                        pageNum = i + 1;
                      } else if (pagination.page <= 3) {
                        pageNum = i + 1;
                      } else if (pagination.page >= pagination.totalPages - 2) {
                        pageNum = pagination.totalPages - 4 + i;
                      } else {
                        pageNum = pagination.page - 2 + i;
                      }

                      return (
                        <button
                          key={pageNum}
                          onClick={() => handlePageChange(pageNum)}
                          className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                            pagination.page === pageNum
                              ? "z-10 bg-[#ff7043] border-[#ff7043] text-white"
                              : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    }
                  )}
                  <button
                    onClick={() => handlePageChange(filters.page + 1)}
                    disabled={filters.page >= pagination.totalPages}
                    className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                  >
                    <span className="sr-only">Next</span>
                    <svg
                      className="h-5 w-5"
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path
                        fillRule="evenodd"
                        d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </button>
                </nav>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
