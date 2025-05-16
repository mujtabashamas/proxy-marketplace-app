"use client";

import React, { useEffect, useState } from "react";
import AdminSidebar from "@/components/admin/AdminSidebar";
import { FiRefreshCw } from "react-icons/fi";
import Modal from "@/components/common/Modal";
import { toast } from "sonner";

export default function StorePage() {
  const [products, setProducts] = useState([]);
  const [digitalProducts, setDigitalProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [search, setSearch] = useState("");
  const [buttonLoading, setButtonLoading] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState(null);
  const [summary, setSummary] = useState({});

  // Auto-refresh every 5s unless modal open
  useEffect(() => {
    let interval;
    if (!showForm && !deleteConfirmation) {
      fetchProducts(search, true);
      interval = setInterval(() => fetchProducts(search, false), 5000);
    }
    return () => interval && clearInterval(interval);
  }, [showForm, deleteConfirmation]);

  async function fetchProducts(search, loading = false) {
    if (loading) setLoading(true);
    setError(null);
    try {
      const params = search ? `?query=${search}` : "";
      const response = await fetch(`/api/admin/product${params}`);
      const data = await response.json();
      setProducts(data || []);

      // Fetch digital products for selection
      const digitalResponse = await fetch("/api/admin/digital-product");
      const digitalData = await digitalResponse.json();
      setDigitalProducts(digitalData.data || []);

      setSummary({
        totalProducts: data?.length || 0,
        activeProducts: data?.filter((p) => p.status === "active")?.length || 0,
        totalPorts: digitalData?.length || 0,
      });
    } catch (e) {
      setError("Failed to load products");
    } finally {
      if (loading) setLoading(false);
    }
  }

  const handleAdd = () => {
    setEditProduct(null);
    setShowForm(true);
  };

  const handleEdit = (product) => {
    setEditProduct(product);
    setShowForm(true);
  };

  const handleDelete = (product) => {
    setDeleteConfirmation(product);
  };

  const confirmDelete = async () => {
    setButtonLoading(true);
    try {
      const response = await fetch(
        `/api/admin/product/${deleteConfirmation._id}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) throw new Error("Failed to delete product");

      setDeleteConfirmation(null);
      fetchProducts(search, true);
      toast.success("Product deleted successfully");
    } catch (e) {
      toast.error("Failed to delete product");
    } finally {
      setButtonLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchProducts(search, true);
  };

  const handleSave = async (form) => {
    setButtonLoading(true);
    setLoading(true);
    try {
      const url = editProduct
        ? `/api/admin/product/${editProduct._id}`
        : "/api/admin/product";

      const method = editProduct ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!response.ok) throw new Error("Failed to save product");

      setShowForm(false);
      fetchProducts(search, true);
      toast.success(
        `Product ${editProduct ? "updated" : "created"} successfully`
      );
    } catch (e) {
      toast.error("Failed to save product");
    } finally {
      setButtonLoading(false);
      setLoading(false);
    }
  };

  // Analytics Card
  const AnalyticsCard = () => (
    <div className="flex gap-6 mb-6">
      <div className="bg-[#23293a] rounded-xl p-4 flex flex-col items-center min-w-[140px]">
        <span className="text-lg text-gray-400">Total Products</span>
        <span className="text-2xl font-bold text-white">
          {summary.totalProducts ?? 0}
        </span>
      </div>
      <div className="bg-[#23293a] rounded-xl p-4 flex flex-col items-center min-w-[140px]">
        <span className="text-lg text-gray-400">Active Products</span>
        <span className="text-2xl font-bold text-white">
          {summary.activeProducts ?? 0}
        </span>
      </div>
      <div className="bg-[#23293a] rounded-xl p-4 flex flex-col items-center min-w-[140px]">
        <span className="text-lg text-gray-400">Available Ports</span>
        <span className="text-2xl font-bold text-white">
          {summary.totalPorts ?? 0}
        </span>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen w-screen bg-gradient-to-br from-[#181d28] to-[#23293a] text-white overflow-hidden">
      <AdminSidebar />
      <main className="flex-1 flex flex-col min-h-screen px-12 py-10 overflow-y-auto">
        <header className="flex items-center justify-between mb-10">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight mb-1">
              Store
            </h2>
            <p className="text-gray-400 text-base">
              Manage your product listings
            </p>
          </div>
          <div className="flex items-center gap-3">
            <form className="flex gap-3" onSubmit={handleSearch}>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products..."
                className="bg-[#23293a] text-white px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="submit"
                className="bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700 transition"
              >
                Search
              </button>
            </form>
            <button
              onClick={handleAdd}
              className="bg-green-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-700 transition"
            >
              Add Product
            </button>
          </div>
        </header>

        <AnalyticsCard />

        {loading ? (
          <div className="text-center text-gray-400">Loading...</div>
        ) : error ? (
          <div className="text-center text-red-400">{error}</div>
        ) : (
          <div className="bg-[#23293a] rounded-xl overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-700">
                  <th className="text-left p-4">Name</th>
                  <th className="text-left p-4">Country</th>
                  <th className="text-left p-4">Carrier</th>
                  <th className="text-left p-4">Daily Price</th>
                  <th className="text-left p-4">Weekly Price</th>
                  <th className="text-left p-4">Monthly Price</th>
                  <th className="text-left p-4">Assigned Ports</th>
                  <th className="text-left p-4">Status</th>
                  <th className="text-left p-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product._id} className="border-b border-gray-700">
                    <td className="p-4">{product.name}</td>
                    <td className="p-4">{product.country}</td>
                    <td className="p-4">{product.carrier}</td>
                    <td className="p-4">${product.pricing.daily}</td>
                    <td className="p-4">${product.pricing.weekly}</td>
                    <td className="p-4">${product.pricing.monthly}</td>
                    <td className="p-4">
                      {product.assignedPorts?.length || 0}
                    </td>
                    <td className="p-4">
                      <span
                        className={`px-2 py-1 rounded-full text-xs ${
                          product.status === "active"
                            ? "bg-green-100 text-green-800"
                            : "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {product.status}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(product)}
                          className="text-blue-400 hover:text-blue-300"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(product)}
                          className="text-red-400 hover:text-red-300"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Add/Edit Product Modal */}
        {showForm && (
          <Modal
            isOpen={showForm}
            onClose={() => setShowForm(false)}
            title={editProduct ? "Edit Product" : "Add New Product"}
          >
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.target);
                handleSave({
                  name: formData.get("name"),
                  country: formData.get("country"),
                  carrier: formData.get("carrier"),
                  pricing: {
                    daily: formData.get("dailyPrice"),
                    weekly: formData.get("weeklyPrice"),
                    monthly: formData.get("monthlyPrice"),
                  },
                  assignedPorts: formData.getAll("ports").map((portId) => ({
                    portId,
                    price: formData.get("portPrice"),
                    tenure: formData.get("tenure"),
                  })),
                  status: formData.get("status"),
                });
              }}
            >
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300">
                    Product Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    defaultValue={editProduct?.name}
                    required
                    className="mt-1 block w-full bg-[#23293a] border border-gray-700 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300">
                    Country
                  </label>
                  <input
                    type="text"
                    name="country"
                    defaultValue={editProduct?.country}
                    required
                    className="mt-1 block w-full bg-[#23293a] border border-gray-700 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300">
                    Carrier
                  </label>
                  <input
                    type="text"
                    name="carrier"
                    defaultValue={editProduct?.carrier}
                    required
                    className="mt-1 block w-full bg-[#23293a] border border-gray-700 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300">
                      Daily Price
                    </label>
                    <input
                      type="number"
                      name="dailyPrice"
                      defaultValue={editProduct?.pricing?.daily}
                      required
                      className="mt-1 block w-full bg-[#23293a] border border-gray-700 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300">
                      Weekly Price
                    </label>
                    <input
                      type="number"
                      name="weeklyPrice"
                      defaultValue={editProduct?.pricing?.weekly}
                      required
                      className="mt-1 block w-full bg-[#23293a] border border-gray-700 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300">
                      Monthly Price
                    </label>
                    <input
                      type="number"
                      name="monthlyPrice"
                      defaultValue={editProduct?.pricing?.monthly}
                      required
                      className="mt-1 block w-full bg-[#23293a] border border-gray-700 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300">
                    Select Ports
                  </label>
                  <select
                    name="ports"
                    multiple
                    className="mt-1 block w-full bg-[#23293a] border border-gray-700 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  >
                    {digitalProducts.map((port) => (
                      <option key={port._id} value={port._id}>
                        {port.portName} - {port.carrier} ({port.proxyType})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300">
                    Status
                  </label>
                  <select
                    name="status"
                    defaultValue={editProduct?.status || "active"}
                    className="mt-1 block w-full bg-[#23293a] border border-gray-700 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="active">Active</option>
                    <option value="hidden">Hidden</option>
                  </select>
                </div>
                <div className="flex justify-end gap-3 mt-6">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="bg-gray-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-gray-700 transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={buttonLoading}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-50"
                  >
                    {buttonLoading
                      ? "Saving..."
                      : editProduct
                      ? "Update"
                      : "Create"}
                  </button>
                </div>
              </div>
            </form>
          </Modal>
        )}

        {/* Delete Confirmation Modal */}
        {deleteConfirmation && (
          <Modal
            isOpen={!!deleteConfirmation}
            onClose={() => setDeleteConfirmation(null)}
            title="Delete Product"
          >
            <div className="space-y-4">
              <p className="text-gray-300">
                Are you sure you want to delete this product? This action cannot
                be undone.
              </p>
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setDeleteConfirmation(null)}
                  className="bg-gray-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-gray-700 transition"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDelete}
                  disabled={buttonLoading}
                  className="bg-red-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-red-700 transition disabled:opacity-50"
                >
                  {buttonLoading ? "Deleting..." : "Delete"}
                </button>
              </div>
            </div>
          </Modal>
        )}
      </main>
    </div>
  );
}
