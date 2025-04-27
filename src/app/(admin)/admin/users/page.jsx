"use client";
import React, { useEffect, useState } from "react";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminUserTable from "@/components/admin/AdminUserTable";
import AdminUserForm from "@/components/admin/AdminUserForm";
import Modal from "@/components/common/Modal";
import { getAdminUsers, createAdminUser, updateAdminUser, deleteAdminUser } from "@/lib/api-clients/admin";

export default function AdminUserPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchUsers();
    // eslint-disable-next-line
  }, []);

  async function fetchUsers(query = "") {
    setLoading(true);
    setError(null);
    try {
      const params = {};
      if (query) params.q = query;
      const data = await getAdminUsers(params);
      setUsers(data?.data || []);
    } catch (e) {
      setError("Failed to load users");
    } finally {
      setLoading(false);
    }
  }

  const handleSearch = (e) => {
    e.preventDefault();
    fetchUsers(search.trim());
  };

  const handleAdd = () => {
    setEditUser(null);
    setShowForm(true);
  };

  const handleEdit = (user) => {
    setEditUser(user);
    setShowForm(true);
  };

  const handleDelete = async (user) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    setLoading(true);
    try {
      await deleteAdminUser(user._id);
      fetchUsers();
    } catch (e) {
      setError("Failed to delete user");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (form) => {
    setLoading(true);
    try {
      if (editUser) {
        await updateAdminUser(editUser._id, form);
      } else {
        await createAdminUser(form);
      }
      setShowForm(false);
      fetchUsers();
    } catch (e) {
      setError("Failed to save user");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen w-screen bg-gradient-to-br from-[#181d28] to-[#23293a] text-white overflow-hidden">
      <AdminSidebar />
      <main className="flex-1 flex flex-col min-h-screen px-12 py-10 overflow-y-auto">
        <header className="flex items-center justify-between mb-10">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight mb-1">Users</h2>
            <p className="text-gray-400 text-base">Admin view and management of users</p>
          </div>
          <form className="flex gap-3" onSubmit={handleSearch}>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or email..."
              className="bg-[#23293a] border-none rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#ff7043]"
            />
            <button
              type="submit"
              className="bg-[#ff7043] text-white px-4 py-2 rounded-lg font-semibold hover:bg-[#ff5722] transition"
            >
              Search
            </button>
            <button
              type="button"
              onClick={handleAdd}
              className="bg-green-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-700 transition ml-4"
            >
              Add User
            </button>
          </form>
        </header>
        <section className="flex-1 bg-[#181d28]/70 rounded-2xl shadow-xl p-8 border border-[#23293a] min-h-[300px] flex flex-col">
          {error && <span className="text-red-400 text-lg mb-4">{error}</span>}
          {loading ? (
            <span className="text-gray-400 text-lg">Loading users...</span>
          ) : (
            <AdminUserTable users={users} onEdit={handleEdit} onDelete={handleDelete} />
          )}
        </section>
        <Modal open={showForm} onClose={() => setShowForm(false)}>
          <AdminUserForm
            initial={editUser}
            onSave={handleSave}
            onCancel={() => setShowForm(false)}
          />
        </Modal>
      </main>
    </div>
  );
}