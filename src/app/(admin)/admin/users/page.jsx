"use client";
import React, { useEffect, useState } from "react";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminUserTable from "@/components/admin/AdminUserTable";
import AdminUserForm from "@/components/admin/AdminUserForm";
import Modal from "@/components/common/Modal";
import {
  getAdminUsers,
  createAdminUser,
  updateAdminUser,
  deleteAdminUser,
  updateAdminUserBalance,
} from "@/lib/api-clients/admin";

export default function AdminUserPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [search, setSearch] = useState("");
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    fetchUsers();
    // eslint-disable-next-line
  }, []);

  // Auto-dismiss notifications after 3 seconds
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        setNotification(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  async function fetchUsers(query = "") {
    setLoading(true);
    setError(null);
    try {
      await updateAdminUserBalance();
      const params = {};
      if (query) params.q = query;
      const response = await getAdminUsers(params);

      if (response.error) {
        throw new Error(response.message || "Failed to load users");
      }

      setUsers(response?.data || []);
    } catch (e) {
      setError(e.message || "Failed to load users");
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
      const response = await deleteAdminUser(user._id);

      if (response.error) {
        throw new Error(response.message || "Failed to delete user");
      }

      // Optimistically update UI by removing the user
      setUsers(users.filter((u) => u._id !== user._id));
      setNotification({
        type: "success",
        message: "User deleted successfully",
      });
    } catch (e) {
      setError(e.message || "Failed to delete user");
      setNotification({
        type: "error",
        message: e.message || "Failed to delete user",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (form) => {
    setLoading(true);
    try {
      let response;

      if (editUser) {
        response = await updateAdminUser(editUser._id, form);

        if (response.error) {
          throw new Error(response.message || "Failed to update user");
        }

        // Optimistically update UI
        setUsers(
          users.map((u) => (u._id === editUser._id ? response.data : u))
        );
        setNotification({
          type: "success",
          message: "User updated successfully",
        });
      } else {
        response = await createAdminUser(form);

        if (response.error) {
          throw new Error(response.message || "Failed to create user");
        }

        // Optimistically update UI by adding the new user
        setUsers([...users, response.data]);
        setNotification({
          type: "success",
          message: "User created successfully",
        });
      }

      setShowForm(false);
    } catch (e) {
      setError(e.message || "Failed to save user");
      setNotification({
        type: "error",
        message: e.message || "Failed to save user",
      });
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
            <h2 className="text-3xl font-extrabold tracking-tight mb-1">
              Users
            </h2>
            <p className="text-gray-400 text-base">
              Admin view and management of users
            </p>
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

        {notification && (
          <div
            className={`mb-4 p-3 rounded-lg flex items-center ${
              notification.type === "success"
                ? "bg-green-900/50 text-green-300"
                : "bg-red-900/50 text-red-300"
            }`}
          >
            {notification.type === "success" ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 mr-2"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clipRule="evenodd"
                />
              </svg>
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 mr-2"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
            )}
            {notification.message}
          </div>
        )}

        <section className="flex-1 bg-[#181d28]/70 rounded-2xl shadow-xl p-8 border border-[#23293a] min-h-[300px] flex flex-col">
          {error && !notification && (
            <div className="mb-4 p-3 rounded-lg bg-red-900/50 text-red-300 flex items-center">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 mr-2"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
              {error}
            </div>
          )}

          {loading && users.length === 0 ? (
            <div className="flex items-center justify-center h-48">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#ff7043]"></div>
            </div>
          ) : (
            <AdminUserTable
              users={users}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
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
