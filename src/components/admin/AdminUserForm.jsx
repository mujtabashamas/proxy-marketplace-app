import React, { useState, useEffect } from "react";

export default function AdminUserForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    role: "user",
    status: "active",
    password: "",
    ...initial,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [balanceAdjustment, setBalanceAdjustment] = useState(0);
  const [adjustmentType, setAdjustmentType] = useState("add"); // "add" or "remove"

  useEffect(() => {
    setForm({
      name: "",
      email: "",
      role: "user",
      status: "active",
      password: "",
      ...initial,
    });
    setBalanceAdjustment(0);
    setAdjustmentType("add");
  }, [initial]);

  function handleChange(e) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  }

  function handleSubmit(e) {
    e.preventDefault();

    // If we're in edit mode and there's a balance adjustment, add it to the form data
    if (initial && balanceAdjustment !== 0) {
      const currentBalance = parseFloat(form.balance || 0);
      const adjustment = parseFloat(balanceAdjustment);

      // Calculate new balance based on adjustment type
      const newBalance =
        adjustmentType === "add"
          ? currentBalance + adjustment
          : currentBalance - adjustment;

      // Update the form with the new balance
      onSave({
        ...form,
        adjustmentType: adjustmentType,
        balanceAdjustment: adjustment,
        balance: Math.max(0, newBalance), // Ensure balance doesn't go below 0
      });
    } else {
      onSave(form);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-4 bg-[#23293a] p-6 rounded-2xl border border-[#23293a] w-full max-w-md"
    >
      <label className="flex flex-col gap-1">
        <span className="text-gray-300">Name</span>
        <input
          name="name"
          value={form.name || form.fullName || ""}
          onChange={handleChange}
          className="bg-[#181d28] border-none rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#ff7043]"
          required
        />
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-gray-300">Email</span>
        <input
          name="email"
          type="email"
          value={form.email || ""}
          onChange={handleChange}
          className="bg-[#181d28] border-none rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#ff7043]"
          required
        />
      </label>

      {/* Password field - only required for new users */}
      {!initial && (
        <label className="flex flex-col gap-1">
          <span className="text-gray-300">
            Password {initial ? "(Leave blank to keep unchanged)" : ""}
          </span>
          <div className="relative">
            <input
              name="password"
              type={showPassword ? "text" : "password"}
              value={form.password || ""}
              onChange={handleChange}
              className="bg-[#181d28] border-none rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#ff7043] w-full"
              required={!initial}
              placeholder={initial ? "••••••••" : ""}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
            >
              {showPassword ? (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                  <path
                    fillRule="evenodd"
                    d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z"
                    clipRule="evenodd"
                  />
                </svg>
              ) : (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M3.707 2.293a1 1 0 00-1.414 1.414l14 14a1 1 0 001.414-1.414l-1.473-1.473A10.014 10.014 0 0019.542 10C18.268 5.943 14.478 3 10 3a9.958 9.958 0 00-4.512 1.074l-1.78-1.781zm4.261 4.26l1.514 1.515a2.003 2.003 0 012.45 2.45l1.514 1.514a4 4 0 00-5.478-5.478z"
                    clipRule="evenodd"
                  />
                  <path d="M12.454 16.697L9.75 13.992a4 4 0 01-3.742-3.741L2.335 6.578A9.98 9.98 0 00.458 10c1.274 4.057 5.065 7 9.542 7 .847 0 1.669-.105 2.454-.303z" />
                </svg>
              )}
            </button>
          </div>
        </label>
      )}

      {/* Balance adjustment field - only shown in edit mode */}
      {initial && (
        <div className="bg-[#1E2433] p-4 rounded-lg border border-[#2A3349]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-gray-300 font-medium">Current Balance</span>
            <span className="text-white font-semibold">
              {parseFloat(form.balance || 0).toFixed(2)} Credits
            </span>
          </div>

          <div className="flex flex-col gap-3 mt-3">
            <label className="text-gray-300 text-sm">Adjust Balance</label>
            <div className="flex gap-2">
              <select
                value={adjustmentType}
                onChange={(e) => setAdjustmentType(e.target.value)}
                className="bg-[#181d28] border-none rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-[#ff7043]"
              >
                <option value="add">Add</option>
                <option value="remove">Remove</option>
              </select>
              <div className="relative flex-1">
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={balanceAdjustment}
                  onChange={(e) => setBalanceAdjustment(e.target.value)}
                  className="bg-[#181d28] border-none rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#ff7043] w-full"
                  placeholder="0.00"
                />
                <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                  Credits
                </span>
              </div>
            </div>

            <div className="mt-2 flex items-center justify-between text-sm">
              <span className="text-gray-400">New Balance:</span>
              <span
                className={`font-medium ${
                  adjustmentType === "add" ? "text-green-400" : "text-red-400"
                }`}
              >
                {parseFloat(
                  adjustmentType === "add"
                    ? parseFloat(form.balance || 0) +
                        parseFloat(balanceAdjustment || 0)
                    : Math.max(
                        0,
                        parseFloat(form.balance || 0) -
                          parseFloat(balanceAdjustment || 0)
                      )
                ).toFixed(2)}{" "}
                Credits
              </span>
            </div>
          </div>
          {/* Notes field for credit adjustment */}
          <label className="flex flex-col gap-1 mt-4">
            <span className="text-gray-300">Notes (for credit adjustment)</span>
            <textarea
              name="creditNotes"
              value={form.creditNotes || ""}
              onChange={handleChange}
              className="bg-[#181d28] border-none rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#ff7043] min-h-[60px]"
              placeholder="Add a note for this credit adjustment (optional)"
            />
          </label>
        </div>
      )}

      <label className="flex flex-col gap-1">
        <span className="text-gray-300">Role</span>
        <select
          name="role"
          value={form.role || "user"}
          onChange={handleChange}
          className="bg-[#181d28] border-none rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-[#ff7043]"
        >
          <option value="user">User</option>
          <option value="admin">Admin</option>
        </select>
      </label>
      {/* <label className="flex flex-col gap-1">
        <span className="text-gray-300">Status</span>
        <select
          name="status"
          value={form.status || "active"}
          onChange={handleChange}
          className="bg-[#181d28] border-none rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-[#ff7043]"
        >
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </label> */}
      <div className="flex gap-4 mt-2">
        <button
          type="submit"
          className="bg-[#ff7043] text-white px-4 py-2 rounded-lg font-semibold hover:bg-[#ff5722] transition"
        >
          Save
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="bg-gray-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-gray-700 transition"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
