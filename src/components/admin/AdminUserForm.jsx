import React, { useState, useEffect } from "react";

export default function AdminUserForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    role: "user",
    status: "active",
    ...initial,
  });

  useEffect(() => {
    setForm({
      name: "",
      email: "",
      role: "user",
      status: "active",
      ...initial,
    });
  }, [initial]);

  function handleChange(e) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    onSave(form);
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 bg-[#23293a] p-6 rounded-2xl border border-[#23293a] w-full max-w-md">
      <label className="flex flex-col gap-1">
        <span className="text-gray-300">Name</span>
        <input
          name="name"
          value={form.name}
          onChange={handleChange}
          className="bg-[#181d28] border-none rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none"
          required
        />
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-gray-300">Email</span>
        <input
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
          className="bg-[#181d28] border-none rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none"
          required
        />
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-gray-300">Role</span>
        <select
          name="role"
          value={form.role}
          onChange={handleChange}
          className="bg-[#181d28] border-none rounded-lg px-4 py-2 text-white focus:outline-none"
        >
          <option value="user">User</option>
          <option value="admin">Admin</option>
        </select>
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-gray-300">Status</span>
        <select
          name="status"
          value={form.status}
          onChange={handleChange}
          className="bg-[#181d28] border-none rounded-lg px-4 py-2 text-white focus:outline-none"
        >
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </label>
      <div className="flex gap-4 mt-2">
        <button type="submit" className="bg-[#ff7043] text-white px-4 py-2 rounded-lg font-semibold hover:bg-[#ff5722] transition">
          Save
        </button>
        <button type="button" onClick={onCancel} className="bg-gray-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-gray-700 transition">
          Cancel
        </button>
      </div>
    </form>
  );
}
