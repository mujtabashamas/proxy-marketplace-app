import React, { useState, useEffect } from "react";

export default function AdminServerForm({
  initial,
  onSave,
  onCancel,
  loading = false,
  onlyFields = ["name", "username", "password"],
  viewOnly = false,
}) {
  const [form, setForm] = useState({
    name: "",
    url: "",
    domain: "",
    username: "",
    password: "",
    ...initial,
  });

  useEffect(() => {
    setForm({
      name: "",
      url: "",
      domain: "",
      username: "",
      password: "",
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
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-4 bg-[#23293a] p-6 rounded-2xl border border-[#23293a] w-full max-w-md"
    >
      <h2 className="text-xl font-semibold text-white mb-2">
        {viewOnly
          ? "Server Details"
          : initial
          ? "Edit Server"
          : "Add New Server"}
      </h2>

      {/* Name field always shown */}
      <label className="flex flex-col gap-1">
        <span className="text-gray-300">Server Name</span>
        <input
          name="name"
          value={form.name}
          onChange={handleChange}
          className="bg-[#181d28] border-none rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none"
          placeholder="e.g. Proxy Server 1"
          required
          disabled={viewOnly}
        />
      </label>
      {/* URL only in add mode and not viewOnly */}
      {!initial && !viewOnly && (
        <label className="flex flex-col gap-1">
          <span className="text-gray-300">Server URL</span>
          <input
            name="url"
            value={form.url}
            onChange={handleChange}
            className="bg-[#181d28] border-none rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none"
            placeholder="e.g. http://server:port"
            required
          />
        </label>
      )}
      {/* Domain field: always shown, required, editable unless viewOnly */}
      <label className="flex flex-col gap-1">
        <span className="text-gray-300">Domain</span>
        <input
          name="domain"
          value={form.domain}
          onChange={handleChange}
          className="bg-[#181d28] border-none rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none"
          placeholder="e.g. example.com"
          required
          disabled={viewOnly}
        />
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-gray-300">Server Username</span>
        <input
          name="username"
          value={form.username}
          onChange={handleChange}
          className="bg-[#181d28] border-none rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none"
          placeholder="Proxy username"
          required
          disabled={viewOnly}
        />
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-gray-300">Server Password</span>
        <input
          name="password"
          type="password"
          value={form.password}
          onChange={handleChange}
          className="bg-[#181d28] border-none rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none"
          placeholder="Proxy password"
          required
          disabled={viewOnly}
        />
      </label>
      {/* Buttons: hide in viewOnly mode */}
      {!viewOnly && (
        <div className="flex gap-4 mt-2">
          <button
            type="submit"
            className={`bg-[#ff7043] text-white px-4 py-2 rounded-lg font-semibold hover:bg-[#ff5722] transition ${
              loading ? "opacity-60 cursor-not-allowed" : ""
            }`}
            disabled={loading}
          >
            {loading
              ? initial
                ? "Saving..."
                : "Creating..."
              : initial
              ? "Edit"
              : "Create"}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="bg-gray-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-gray-700 transition"
            disabled={loading}
          >
            Cancel
          </button>
        </div>
      )}
    </form>
  );
}
