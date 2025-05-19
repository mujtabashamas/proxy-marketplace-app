"use client";
import { useState, useEffect } from "react";
import AdminSidebar from "@/components/admin/AdminSidebar";
import { getAdminSettings, updateAdminSettings } from "@/lib/api-clients/admin";
import {
  FiSettings,
  FiDollarSign,
  FiCalendar,
  FiSave,
  FiLoader,
  FiCheck,
} from "react-icons/fi";

export default function AdminSettingsPage() {
  const [pricing, setPricing] = useState({
    daily: "",
    weekly: "",
    monthly: "",
  });
  const [defaults, setDefaults] = useState({
    uploadLimit: 0,
    downloadLimit: 0,
    quota: 0,
    quotaType: "daily",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    async function fetchPricing() {
      setLoading(true);
      try {
        const res = await getAdminSettings();
        setPricing(res.data.pricing);
        setDefaults({
          uploadLimit: res.data.defaultSettings?.uploadLimit ?? 0,
          downloadLimit: res.data.defaultSettings?.downloadLimit ?? 0,
          quota: res.data.defaultSettings?.quota ?? 0,
          quotaType: res.data.defaultSettings?.quotaType ?? "daily",
        });
      } catch (e) {
        setToast({ type: "error", message: "Failed to load pricing" });
      } finally {
        setLoading(false);
      }
    }
    fetchPricing();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (["daily", "weekly", "monthly"].includes(name)) {
      setPricing((prev) => ({ ...prev, [name]: value }));
    } else {
      setDefaults((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setToast(null);
    try {
      const res = await updateAdminSettings({
        // daily: Number(pricing.daily),
        // weekly: Number(pricing.weekly),
        // monthly: Number(pricing.monthly),
        uploadLimit: Number(defaults.uploadLimit),
        downloadLimit: Number(defaults.downloadLimit),
        quota: Number(defaults.quota),
        quotaType: defaults.quotaType,
      });
      setPricing(res.data.pricing);
      setDefaults(res.data.defaultSettings);
      setToast({ type: "success", message: "Pricing updated successfully!" });
    } catch (e) {
      setToast({ type: "error", message: "Failed to update pricing" });
    } finally {
      setSaving(false);
      setTimeout(() => setToast(null), 1800);
    }
  };

  return (
    <div className="flex h-screen w-screen bg-gradient-to-br from-[#181d28] to-[#23293a] text-white overflow-hidden">
      <AdminSidebar />
      <main className="flex-1 flex flex-col min-h-screen pl-4 pr-4 md:pr-12 py-10 overflow-y-auto">
        <header className="mb-10 relative">
          <h2 className="text-3xl font-extrabold tracking-tight mb-2 bg-clip-text bg-gradient-to-r">
            Admin Settings
          </h2>
          <p className="text-gray-400 text-base max-w-lg">
            Configure system settings
          </p>
        </header>

        <div className="flex flex-col gap-10 w-full">
          <section className="w-full bg-[#1e2233] rounded-lg shadow-xl border border-[#353a4d] py-10 px-6 md:px-10 mb-2 backdrop-blur-sm relative overflow-hidden">
            <h3 className="text-2xl font-bold mb-6 text-orange-400 flex items-center gap-2">
              <FiDollarSign className="text-orange-400" />
              Defaults Settings
            </h3>
            {loading ? (
              <div className="flex items-center justify-center py-10">
                <FiLoader className="w-8 h-8 text-orange-400 animate-spin" />
                <span className="ml-3 text-gray-400">
                  Loading settings data...
                </span>
              </div>
            ) : (
              <form className="flex flex-col gap-6 w-full">
                {/* <div>
                  <label className="block text-gray-400 mb-2 flex items-center gap-2">
                    <FiCalendar className="text-orange-400" /> Daily Price ($)
                  </label>
                  <div className="relative">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                      <FiDollarSign />
                    </div>
                    <input
                      type="number"
                      name="daily"
                      value={pricing.daily}
                      onChange={handleChange}
                      className="w-full pl-10 pr-4 py-3 rounded-lg bg-[#23293a] border border-[#353a4d] text-white focus:outline-none focus:ring-2 focus:ring-[#ff7043]/50 transition placeholder-gray-500"
                      min="0"
                      step="0.01"
                      placeholder="Enter daily price"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-gray-400 mb-2 flex items-center gap-2">
                    <FiCalendar className="text-orange-400" /> Weekly Price ($)
                  </label>
                  <div className="relative">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                      <FiDollarSign />
                    </div>
                    <input
                      type="number"
                      name="weekly"
                      value={pricing.weekly}
                      onChange={handleChange}
                      className="w-full pl-10 pr-4 py-3 rounded-lg bg-[#23293a] border border-[#353a4d] text-white focus:outline-none focus:ring-2 focus:ring-[#ff7043]/50 transition placeholder-gray-500"
                      min="0"
                      step="0.01"
                      placeholder="Enter weekly price"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-gray-400 mb-2 flex items-center gap-2">
                    <FiCalendar className="text-orange-400" /> Monthly Price ($)
                  </label>
                  <div className="relative">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                      <FiDollarSign />
                    </div>
                    <input
                      type="number"
                      name="monthly"
                      value={pricing.monthly}
                      onChange={handleChange}
                      className="w-full pl-10 pr-4 py-3 rounded-lg bg-[#23293a] border border-[#353a4d] text-white focus:outline-none focus:ring-2 focus:ring-[#ff7043]/50 transition placeholder-gray-500"
                      min="0"
                      step="0.01"
                      placeholder="Enter monthly price"
                    />
                  </div>
                </div> */}
                <div>
                  <label className="block text-gray-400 mb-2 flex items-center gap-2">
                    <FiSettings className="text-orange-400" /> Default Upload
                    Limit (MB)
                  </label>
                  <input
                    type="number"
                    name="uploadLimit"
                    value={defaults.uploadLimit}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lg bg-[#23293a] border border-[#353a4d] text-white focus:outline-none focus:ring-2 focus:ring-[#ff7043]/50 transition placeholder-gray-500"
                    min="0"
                    step="1"
                    placeholder="Default upload limit in MB"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 mb-2 flex items-center gap-2">
                    <FiSettings className="text-orange-400" /> Default Download
                    Limit (MB)
                  </label>
                  <input
                    type="number"
                    name="downloadLimit"
                    value={defaults.downloadLimit}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lg bg-[#23293a] border border-[#353a4d] text-white focus:outline-none focus:ring-2 focus:ring-[#ff7043]/50 transition placeholder-gray-500"
                    min="0"
                    step="1"
                    placeholder="Default download limit in MB"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 mb-2 flex items-center gap-2">
                    <FiSettings className="text-orange-400" /> Default Bandwidth
                    Quota Type
                  </label>
                  <select
                    name="quotaType"
                    value={defaults.quotaType}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lg bg-[#23293a] border border-[#353a4d] text-white focus:outline-none focus:ring-2 focus:ring-[#ff7043]/50 transition placeholder-gray-500"
                    placeholder="Default quota type"
                  >
                    <option value="daily">Daily</option>
                    <option value="monthly">Monthly</option>
                    <option value="lifetime">Life Time</option>
                  </select>
                </div>

                <div>
                  <label className="block text-gray-400 mb-2 flex items-center gap-2">
                    <FiSettings className="text-orange-400" /> Default Bandwidth
                    Quota (MB)
                  </label>
                  <input
                    type="number"
                    name="quota"
                    value={defaults.quota}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lg bg-[#23293a] border border-[#353a4d] text-white focus:outline-none focus:ring-2 focus:ring-[#ff7043]/50 transition placeholder-gray-500"
                    min="0"
                    step="1"
                    placeholder="Default quota in MB"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleSave}
                  className="bg-gradient-to-r from-[#ff7043] to-[#ff5722] hover:from-[#ff5722] hover:to-[#ff7043] text-white px-6 py-3.5 rounded-lg font-bold mt-4 focus:outline-none focus:ring-2 focus:ring-[#ff7043]/50 shadow-lg transition-all duration-300 transform hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:transform-none flex items-center justify-center gap-2"
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <FiLoader className="animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <FiSave />
                      <span>Save Settings</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </section>
        </div>

        {/* Toast Notifications */}
        {toast && (
          <div
            className={`fixed bottom-5 left-5 z-50 px-6 py-3 rounded-lg shadow-2xl animate-fade-in-out pointer-events-none min-w-[220px] flex items-center justify-center gap-2 border ${
              toast.type === "success"
                ? "bg-gradient-to-r from-green-500 to-emerald-600 text-white border-green-400/30"
                : "bg-gradient-to-r from-red-500 to-red-600 text-white border-red-400/30"
            }`}
          >
            {toast.type === "success" ? <FiCheck /> : null}
            {toast.message}
          </div>
        )}
      </main>
    </div>
  );
}
