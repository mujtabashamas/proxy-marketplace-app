"use client";
import { useState } from "react";
import AdminSidebar from "@/components/admin/AdminSidebar";

export default function AdminSettingsPage() {
  const [pricingTiers, setPricingTiers] = useState([
    { name: "Basic", price: 9.99, bandwidth: 5, ports: 1 },
    { name: "Standard", price: 19.99, bandwidth: 10, ports: 3 },
    { name: "Premium", price: 29.99, bandwidth: 20, ports: 5 },
  ]);

  const [defaultSettings, setDefaultSettings] = useState({
    defaultPorts: 1,
    uploadLimit: 5, // in GB
    downloadLimit: 5, // in GB
  });

  const [newTier, setNewTier] = useState({
    name: "Enterprise",
    price: 0,
    bandwidth: 0,
    ports: 0,
  });

  const handleDefaultSettingsChange = (e) => {
    const { name, value } = e.target;
    setDefaultSettings((prev) => ({
      ...prev,
      [name]: Number(value),
    }));
  };

  const handleNewTierChange = (e) => {
    const { name, value } = e.target;
    setNewTier((prev) => ({
      ...prev,
      [name]: name === "name" ? value : Number(value),
    }));
  };

  const handleAddTier = () => {
    if (newTier.name && newTier.price > 0) {
      setPricingTiers([...pricingTiers, newTier]);
      setNewTier({ name: "", price: 0, bandwidth: 0, ports: 0 });
    }
  };

  const handleRemoveTier = (index) => {
    setPricingTiers(pricingTiers.filter((_, i) => i !== index));
  };

  const handleSaveSettings = () => {
    // Here you would implement the API call to save settings
    console.log("Saving settings:", { pricingTiers, defaultSettings });
    alert("Settings saved successfully!");
  };

  return (
    <div className="flex h-screen w-screen bg-gradient-to-br from-[#181d28] to-[#23293a] text-white overflow-hidden">
      <AdminSidebar />
      <main className="flex-1 flex flex-col min-h-screen px-12 py-10 overflow-y-auto">
        <header className="flex items-center justify-between mb-10">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight mb-1">
              Settings
            </h2>
            <p className="text-gray-400 text-base">
              Admin view and management of settings
            </p>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Pricing Tiers Section */}
          <div className="bg-[#23293a] p-6 rounded-xl shadow-lg">
            <h3 className="text-xl font-bold mb-4">Pricing Tiers</h3>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-700">
                    <th className="text-left py-3">Name</th>
                    <th className="text-left py-3">Price ($)</th>
                    <th className="text-left py-3">Bandwidth (GB)</th>
                    <th className="text-left py-3">Ports</th>
                    <th className="text-left py-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pricingTiers.map((tier, index) => (
                    <tr key={index} className="border-b border-gray-700">
                      <td className="py-3">{tier.name}</td>
                      <td className="py-3">${tier.price.toFixed(2)}</td>
                      <td className="py-3">{tier.bandwidth} GB</td>
                      <td className="py-3">{tier.ports}</td>
                      <td className="py-3">
                        <button
                          onClick={() => handleRemoveTier(index)}
                          className="text-red-400 hover:text-red-300"
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-6 grid grid-cols-5 gap-3">
              <input
                type="text"
                name="name"
                value={newTier.name}
                onChange={handleNewTierChange}
                placeholder="Name"
                className="bg-[#181d28] border border-gray-700 rounded px-3 py-2 col-span-1"
              />
              <input
                type="number"
                name="price"
                value={newTier.price}
                onChange={handleNewTierChange}
                placeholder="Price"
                className="bg-[#181d28] border border-gray-700 rounded px-3 py-2 col-span-1"
              />
              <input
                type="number"
                name="bandwidth"
                value={newTier.bandwidth}
                onChange={handleNewTierChange}
                placeholder="Bandwidth (GB)"
                className="bg-[#181d28] border border-gray-700 rounded px-3 py-2 col-span-1"
              />
              <input
                type="number"
                name="ports"
                value={newTier.ports}
                onChange={handleNewTierChange}
                placeholder="Ports"
                className="bg-[#181d28] border border-gray-700 rounded px-3 py-2 col-span-1"
              />
              <button
                onClick={handleAddTier}
                className="bg-[#ff7043] hover:bg-[#ff8a65] text-white rounded px-3 py-2 col-span-1"
              >
                Add Tier
              </button>
            </div>
          </div>

          {/* Default Values Section */}
          <div className="bg-[#23293a] p-6 rounded-xl shadow-lg">
            <h3 className="text-xl font-bold mb-4">
              Default Values for New Users
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">
                  Default Ports
                </label>
                <input
                  type="number"
                  name="defaultPorts"
                  value={defaultSettings.defaultPorts}
                  onChange={handleDefaultSettingsChange}
                  className="w-full bg-[#181d28] border border-gray-700 rounded px-3 py-2"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">
                  Upload Limit (GB)
                </label>
                <input
                  type="number"
                  name="uploadLimit"
                  value={defaultSettings.uploadLimit}
                  onChange={handleDefaultSettingsChange}
                  className="w-full bg-[#181d28] border border-gray-700 rounded px-3 py-2"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">
                  Download Limit (GB)
                </label>
                <input
                  type="number"
                  name="downloadLimit"
                  value={defaultSettings.downloadLimit}
                  onChange={handleDefaultSettingsChange}
                  className="w-full bg-[#181d28] border border-gray-700 rounded px-3 py-2"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 flex justify-end">
          <button
            onClick={handleSaveSettings}
            className="bg-[#ff7043] hover:bg-[#ff8a65] text-white font-medium rounded-lg px-6 py-3"
          >
            Save Settings
          </button>
        </div>
      </main>
    </div>
  );
}
