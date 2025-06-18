"use client";

import React, { useEffect, useState } from "react";
import AdminSidebar from "@/components/admin/AdminSidebar";
import Modal from "@/components/common/Modal";
import { toast } from "sonner";
import {
  getAdminProducts,
  createAdminProduct,
  updateAdminProduct,
  deleteAdminProduct,
  getAdminUnassignedServers,
} from "@/lib/api-clients/admin";

export default function StorePage() {
  const [products, setProducts] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [servers, setServers] = useState([]);
  const [assignedServers, setAssignedServers] = useState([{ serverId: "" }]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editProduct, setEditProduct] = useState(null);

  // Fetch servers when modal is opened
  useEffect(() => {
    if (showForm) {
      getAdminUnassignedServers().then((data) => {
        setServers(data.data || []);
      });
    }
  }, [showForm]);
  const [search, setSearch] = useState("");
  const [filterCountry, setFilterCountry] = useState("");
  const [filterCarrier, setFilterCarrier] = useState("");
  const [sortField, setSortField] = useState("");
  const [sortDirection, setSortDirection] = useState("asc");
  const [buttonLoading, setButtonLoading] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState(null);
  const [nameSortOrder, setNameSortOrder] = useState("asc"); // or 'desc'

  useEffect(() => {
    fetchProducts(search, true);
  }, []);

  const handleNameSort = () => {
    setNameSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
  };

  const sortedProducts = [...products].sort((a, b) => {
    const nameA = (a.product?.name || a.name || "").toLowerCase();
    const nameB = (b.product?.name || b.name || "").toLowerCase();
    if (nameSortOrder === "asc") {
      return nameA.localeCompare(nameB);
    } else {
      return nameB.localeCompare(nameA);
    }
  });

  // Trigger filtering/search when any filter/search value changes
  useEffect(() => {
    fetchProducts(search, true);
  }, [search, filterCountry, filterCarrier, sortField, sortDirection]);

  async function fetchProducts(search, loading = false) {
    if (loading) setLoading(true);
    setError(null);
    try {
      const data = await getAdminProducts();
      let productsData = data.data || [];
      setAllProducts(productsData);
      // Search by name
      if (search) {
        productsData = productsData.filter((p) =>
          p.name?.toLowerCase().includes(search.toLowerCase())
        );
      }
      // Filtering
      if (filterCountry) {
        productsData = productsData.filter(
          (p) => p.country?.toLowerCase() === filterCountry.toLowerCase()
        );
      }
      if (filterCarrier) {
        productsData = productsData.filter(
          (p) => p.carrier?.toLowerCase() === filterCarrier.toLowerCase()
        );
      }
      // Sorting
      if (sortField) {
        productsData = productsData.sort((a, b) => {
          let aValue = a[sortField] || "";
          let bValue = b[sortField] || "";
          aValue = aValue.toLowerCase();
          bValue = bValue.toLowerCase();
          if (aValue < bValue) return sortDirection === "asc" ? -1 : 1;
          if (aValue > bValue) return sortDirection === "asc" ? 1 : -1;
          return 0;
        });
      }
      setProducts(productsData);
    } catch (e) {
      setError("Failed to load products");
    } finally {
      if (loading) setLoading(false);
    }
  }

  const handleAdd = async () => {
    setAssignedServers([{ serverId: "" }]);
    setShowForm(true);
    setEditProduct(null);
  };

  const handleEdit = (product) => {
    setEditProduct(product);
    setAssignedServers(
      product.assignedServers && product.assignedServers.length > 0
        ? product.assignedServers.map((id) => ({ serverId: id }))
        : [{ serverId: "" }]
    );
    setShowForm(true);
  };

  const handleDelete = (product) => {
    setDeleteConfirmation(product);
  };

  const confirmDelete = async () => {
    setButtonLoading(true);
    try {
      const res = await deleteAdminProduct(deleteConfirmation._id);
      if (res.error) {
        toast.error(res.message || "Failed to delete product");
        return;
      }
      await fetchProducts(search, true);
      setDeleteConfirmation(null);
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

  const handleSave = async (formData) => {
    setButtonLoading(true);

    // Filter out any empty server selections
    const validAssignedServers = assignedServers
      .map((s) => ({
        serverId: s.serverId?._id || s.serverId,
        ...(s.serverId?.name && { name: s.serverId.name }),
      }))
      .filter((s) => s.serverId);

    // if (validAssignedServers.length === 0) {
    //   toast.error("Please select at least one server");
    //   setButtonLoading(false);
    //   return;
    // }
    // console.log(formData);

    try {
      const productData = {
        ...formData,
        assignedServers: validAssignedServers.map((s) => s.serverId),
        // pricing: {
        //   daily: formData.dailyPrice,
        //   weekly: formData.weeklyPrice,
        //   monthly: formData.monthlyPrice,
        // },
      };

      if (editProduct) {
        const res = await updateAdminProduct(editProduct._id, productData);
        if (res.error) {
          toast.error(res.message || "Failed to update product");
          return;
        }
        toast.success("Product updated successfully");
      } else {
        const res = await createAdminProduct(productData);
        if (res.error) {
          toast.error(res.message || "Failed to create product");
          return;
        }
        toast.success("Product created successfully");
      }

      await fetchProducts(search, true);
      setShowForm(false);
      setEditProduct(null);
      setAssignedServers([{ serverId: "" }]);
    } catch (e) {
      console.error("Save error:", e);
      toast.error(e.response?.data?.message || "Failed to save product");
    } finally {
      setButtonLoading(false);
      setLoading(false);
    }
  };

  return (
    <main className="flex-1 flex flex-col min-h-screen px-12 py-10 overflow-y-auto">
      <header className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between mb-10">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight mb-1">Store</h2>
          <p className="text-gray-400 text-base">
            Manage your product listings
          </p>
        </div>
        <div className="flex flex-col md:flex-row gap-6 md:gap-3 w-full md:w-auto">
          <div className="flex flex-col md:flex-row gap-6 md:gap-3 w-full md:w-auto">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              className="bg-[#23293a] text-white px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <select
              value={filterCountry}
              onChange={(e) => setFilterCountry(e.target.value)}
              className="bg-[#23293a] text-white px-4 py-2 rounded-lg focus:outline-none border border-gray-700"
            >
              <option value="">All Countries</option>
              {[
                ...new Set(allProducts.map((p) => p.country).filter(Boolean)),
              ].map((country) => (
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
              {[
                ...new Set(allProducts.map((p) => p.carrier).filter(Boolean)),
              ].map((carrier) => (
                <option key={carrier} value={carrier}>
                  {carrier}
                </option>
              ))}
            </select>
            <button
              className="bg-[#23293a] text-white px-4 py-2 rounded-lg focus:outline-none border border-gray-700"
              onClick={handleNameSort}
            >
              Sort By Name
              {nameSortOrder === "asc" ? " ▲" : " ▼"}
            </button>
          </div>
          <button
            onClick={handleAdd}
            className="bg-green-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-700 transition cursor-pointer"
          >
            Add Product
          </button>
        </div>
      </header>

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
                <th
                  className="text-left p-4 cursor-pointer"
                  onClick={() => {
                    setSortField("country");
                    setSortDirection(
                      sortField === "country" && sortDirection === "asc"
                        ? "desc"
                        : "asc"
                    );
                  }}
                >
                  Country{" "}
                  {sortField === "country"
                    ? sortDirection === "asc"
                      ? "▲"
                      : "▼"
                    : null}
                </th>
                <th
                  className="text-left p-4 cursor-pointer"
                  onClick={() => {
                    setSortField("carrier");
                    setSortDirection(
                      sortField === "carrier" && sortDirection === "asc"
                        ? "desc"
                        : "asc"
                    );
                  }}
                >
                  Carrier{" "}
                  {sortField === "carrier"
                    ? sortDirection === "asc"
                      ? "▲"
                      : "▼"
                    : null}
                </th>
                <th className="text-left p-4">Daily Price</th>
                <th className="text-left p-4">Weekly Price</th>
                <th className="text-left p-4">Monthly Price</th>
                <th className="text-left p-4">Total Ports</th>
                <th className="text-left p-4">Available Ports</th>
                <th className="text-left p-4">Status</th>
                <th className="text-left p-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products?.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center p-4">
                    No products found
                  </td>
                </tr>
              ) : (
                sortedProducts?.map((product) => (
                  <tr key={product._id} className="border-b border-gray-700">
                    <td className="p-4">{product.name}</td>
                    <td className="p-4">{product.country}</td>
                    <td className="p-4">{product.carrier}</td>
                    <td className="p-4">${product.pricing.daily}</td>
                    <td className="p-4">${product.pricing.weekly}</td>
                    <td className="p-4">${product.pricing.monthly}</td>
                    <td className="p-4">{product.totalPorts || 0}</td>
                    <td className="p-4">{product.availablePorts || 0}</td>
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
                          className="bg-yellow-600 text-white px-3 py-2 rounded-md text-sm font-semibold transition shadow-sm focus:outline-none focus:ring-2 focus:ring-gray-400 cursor-pointer hover:bg-yellow-700"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(product)}
                          className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-md text-sm font-semibold transition shadow-sm focus:outline-none focus:ring-2 focus:ring-red-400 cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Add/Edit Product Modal */}
      {showForm && (
        <Modal
          open={showForm}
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
                  daily:
                    formData.get("dailyPrice") ||
                    editProduct?.pricing?.daily ||
                    0,
                  weekly:
                    formData.get("weeklyPrice") ||
                    editProduct?.pricing?.weekly ||
                    0,
                  monthly:
                    formData.get("monthlyPrice") ||
                    editProduct?.pricing?.monthly ||
                    0,
                },
                assignedServers: assignedServers
                  .map((row) => row.serverId)
                  .filter(Boolean),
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
                <select
                  name="country"
                  defaultValue={editProduct?.country || ""}
                  required
                  className="mt-1 block w-full bg-[#23293a] border border-gray-700 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="" disabled>
                    Select a country
                  </option>
                  <option value="USA">USA</option>
                  <option value="CANADA">CANADA</option>
                  <option value="UK">UK</option>
                </select>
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
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <label className="block text-sm font-medium text-gray-300">
                    Assigned Servers
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setAssignedServers([...assignedServers, { serverId: "" }])
                    }
                    className="text-sm text-blue-400 hover:text-blue-300 flex items-center gap-1"
                  >
                    <span>+</span> Add Server
                  </button>
                </div>

                {/* Display assigned servers as chips */}
                <div className="flex flex-wrap gap-2 mb-2">
                  {assignedServers
                    .filter((row) => row.serverId)
                    .map((row, idx) => {
                      return (
                        <div
                          key={`assigned-${row.serverId._id}`}
                          className="flex items-center gap-2 bg-blue-900/30 border border-blue-700 rounded-full px-3 py-1 text-sm"
                        >
                          <span>{row.serverId.name}</span>
                          <button
                            type="button"
                            onClick={() => {
                              const updated = assignedServers.filter(
                                (item) =>
                                  (item.serverId?._id || item.serverId) !==
                                  row.serverId._id
                              );
                              setAssignedServers(
                                updated.length > 0
                                  ? updated
                                  : [{ serverId: "" }]
                              );
                              setServers((prev) => {
                                const updated = prev.filter(
                                  (id) => id._id !== row.serverId._id
                                );
                                console.log("prev", prev);
                                console.log("updated", updated);
                                return [...updated, row.serverId];
                              });
                            }}
                            className="text-gray-300 hover:text-white"
                            title="Unassign server"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="h-3.5 w-3.5"
                              viewBox="0 0 20 20"
                              fill="currentColor"
                            >
                              <path
                                fillRule="evenodd"
                                d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                                clipRule="evenodd"
                              />
                            </svg>
                          </button>
                        </div>
                      );
                    })}
                </div>

                {/* Server selection dropdowns */}
                {assignedServers.filter((row) => !row.serverId).length > 0 && (
                  <div className="space-y-2">
                    {assignedServers
                      .filter((row) => !row.serverId)
                      .map((_, idx) => (
                        <div
                          key={`empty-${idx}`}
                          className="flex items-start gap-2"
                        >
                          <div className="flex-1">
                            <div className="relative">
                              <select
                                value=""
                                onChange={(e) => {
                                  const serverId = e.target.value;
                                  if (!serverId) return;

                                  const server = servers.find(
                                    (s) => s._id === serverId
                                  );
                                  const updated = [...assignedServers];
                                  updated[
                                    updated.findIndex((r) => !r.serverId)
                                  ] = { serverId: server || serverId };
                                  setAssignedServers(updated);
                                }}
                                className="w-full bg-[#23293a] border border-gray-700 rounded-md shadow-sm py-2 pl-3 pr-8 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none"
                              >
                                <option value="">
                                  Select a server to assign...
                                </option>
                                {servers
                                  .filter(
                                    (server) =>
                                      !assignedServers.some(
                                        (s) =>
                                          (s.serverId?._id || s.serverId) ===
                                          server._id
                                      )
                                  )
                                  .map((server) => (
                                    <option key={server._id} value={server._id}>
                                      {server.name || server.ip || server._id}
                                    </option>
                                  ))}
                              </select>
                              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
                                <svg
                                  className="fill-current h-4 w-4"
                                  xmlns="http://www.w3.org/2000/svg"
                                  viewBox="0 0 20 20"
                                >
                                  <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                                </svg>
                              </div>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              const updated = assignedServers.filter(
                                (_, i) =>
                                  i !==
                                  assignedServers.findIndex((r) => !r.serverId)
                              );
                              setAssignedServers(
                                updated.length > 0
                                  ? updated
                                  : [{ serverId: "" }]
                              );
                            }}
                            className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-900/30 rounded-md transition-colors self-start"
                            title="Remove server field"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="h-4 w-4"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                              />
                            </svg>
                          </button>
                        </div>
                      ))}
                  </div>
                )}

                <p className="text-xs text-gray-400 mt-1">
                  {assignedServers.length === 0
                    ? "No servers assigned yet"
                    : `${
                        assignedServers.filter((s) => s.serverId).length
                      } server(s) selected`}
                </p>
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
          open={!!deleteConfirmation}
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
                className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-md text-sm font-semibold transition shadow-sm focus:outline-none focus:ring-2 focus:ring-red-400 cursor-pointer"
              >
                {buttonLoading ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </main>
  );
}
