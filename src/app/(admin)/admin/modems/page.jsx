"use client";
import React, { useEffect, useState } from "react";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminModemTable from "@/components/admin/AdminModemTable";
import AdminModemForm from "@/components/admin/AdminModemForm";
import Modal from "@/components/common/Modal";
import ModemDetailsModal from "@/components/admin/ModemDetailsModal";
import {
  getAdminModems,
  rebootAdminModem,
  deleteAdminModem,
  achieveAdminModem,
  resetModemByUsb,
  achieveSelectedAdminModem,
  // updateAdminModem,
} from "@/lib/api-clients/admin";
import { toast } from "sonner";

export default function AdminUserPage() {
  const [modems, setModems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editModem, setEditModem] = useState(null);
  const [search, setSearch] = useState("");
  const [viewDetails, setViewDetails] = useState(null);
  const [achievingModem, setAchievingModem] = useState(false);
  const [activeTab, setActiveTab] = useState("active"); // "active" or "archived"
  const [selectedModems, setSelectedModems] = useState([]);
  const [usbLoading, setUsbLoading] = useState(false);
  const [sortOption, setSortOption] = useState("");

  // Sort modems based on the selected sort option
  const sortModems = (modems, option) => {
    if (!option) return [...modems];

    return [...modems].sort((a, b) => {
      switch (option) {
        case "name-asc":
          return (a.nick || "").localeCompare(b.nick || "");
        case "name-desc":
          return (b.nick || "").localeCompare(a.nick || "");
        case "status-asc":
          // Sort by isOnline: true first, then false
          if (a.isOnline === b.isOnline) return 0;
          return a.isOnline ? -1 : 1;
        case "status-desc":
          // Sort by isOnline: false first, then true
          if (a.isOnline === b.isOnline) return 0;
          return a.isOnline ? 1 : -1;
        default:
          return 0;
      }
    });
  };

  useEffect(() => {
    fetchModems();
    // eslint-disable-next-line
  }, []);

  async function fetchModems() {
    setLoading(true);
    setError(null);
    try {
      // Check if serverId exists in URL
      const urlParams = new URLSearchParams(window.location.search);
      const serverId = urlParams.get("serverId");

      let queryString;
      if (serverId) {
        queryString = `?serverId=${serverId}`;
      } else if (search) {
        queryString = `?query=${search}`;
      } else {
        queryString = "";
      }

      const data = await getAdminModems(queryString);
      // Attach digitalProductsDetails for each modem (simulate population for modal)
      const modemsArr = data?.data?.modem || [];
      // This assumes digitalProducts are already populated, otherwise, you'll need to fetch them
      setModems(
        modemsArr.map((m) => ({
          ...m,
          digitalProductsDetails: (data?.data?.digitalProducts || []).filter(
            (d) => m.digitalProducts?.includes(d._id)
          ),
        }))
      );
    } catch (e) {
      setError("Failed to load modems");
    } finally {
      setLoading(false);
    }
  }

  // Filter modems based on the active tab
  const filteredModems = sortModems(
    modems.filter((modem) => {
      if (activeTab === "active") {
        return !modem.isArchived;
      } else {
        return modem.isArchived;
      }
    }),
    sortOption
  );

  const handleSearch = (e) => {
    e.preventDefault();
    fetchModems(search.trim());
  };

  const handleAdd = () => {
    setEditModem(null);
    setShowForm(true);
  };

  const handleEdit = (modem) => {
    setEditModem(modem);
    setShowForm(true);
  };

  const handleDelete = async (modem) => {
    if (!window.confirm("Are you sure you want to delete this modem?")) return;
    setLoading(true);
    try {
      let res = await deleteAdminModem(modem._id);
      if (res.data) {
        toast.success(res.message || "Modem deleted successfully");
      }
      fetchModems();
    } catch (e) {
      console.log(e);
      if (e.response?.data?.error) {
        toast.error(e.response.data.error || "Failed to delete modem");
        return;
      }
      toast.error("Failed to delete modem");
      setError("Failed to delete modem");
    } finally {
      setLoading(false);
    }
  };

  const handleAchieve = async (modem) => {
    if (!window.confirm("Are you sure you want to archive this modem?")) return;

    setAchievingModem(true);
    try {
      let response = await achieveAdminModem(modem._id, !modem.isArchived);

      if (response.error) {
        toast.error(response.message || "Failed to archive modem");
        return;
      }

      if (response.data) {
        toast.success(response.message || "Modem archived successfully");
      }

      fetchModems(); // Refresh the modems list
    } catch (err) {
      console.log(err);
      if (err.response?.data?.error) {
        toast.error(err.response.data.error || "Failed to archive modem");
        return;
      }
      toast.error("Failed to archive modem");
      setError({ type: "error", message: err.message });
    } finally {
      setAchievingModem(false);
    }
  };

  const handleSave = async (form) => {
    setLoading(true);
    try {
      // if (editModem) {
      //   await updateAdminModem({ id: editModem._id, ...form });
      // } else {
      //   await createAdminModem(form);
      // }
      setShowForm(false);
      fetchModems();
    } catch (e) {
      setError("Failed to save modem");
    } finally {
      setLoading(false);
    }
  };

  const handleReboot = async (modem) => {
    setLoading(true);
    try {
      let res = await rebootAdminModem(modem);
      if (res.data) {
        toast.success(res.message || "Modem rebooted successfully");
      }
      fetchModems();
    } catch (e) {
      console.log(e);
      if (e.response?.data?.error) {
        toast.error(e.response.data.error || "Failed to reboot modem");
        return;
      }
      toast.error("Failed to reboot modem");
    } finally {
      setLoading(false);
    }
  };

  const handleAchieveSelected = async (e) => {
    if (!window.confirm("Are you sure you want to archive these modems?"))
      return;
    try {
      const response = await achieveSelectedAdminModem(
        selectedModems,
        activeTab === "active"
      );
      if (response.error) {
        toast.error(response.message || "Failed to archive modems");
        return;
      }

      if (response.data) {
        fetchModems();
        toast.success(response.message || "Modems archived successfully");
      }
    } catch (err) {
      console.log(err);
      if (err.response?.data?.error) {
        toast.error(err.response.data.error || "Failed to archive modems");
        return;
      }
      toast.error("Failed to archive modems");
      setError("Failed to archive modems");
    } finally {
      setSelectedModems([]);
    }
  };

  const handleResetByUsb = async (modem) => {
    setUsbLoading(true);
    try {
      const res = await resetModemByUsb({ imei: modem.imei });

      if (res.data.message) {
        toast.success(res.data.message);
        return;
      }
      if (res.data) {
        toast.success(res.message || "Modem reset by USB successfully");
      }
    } catch (e) {
      console.log(e);
      if (e.response?.data?.error) {
        toast.error(e.response.data.error || "Failed to reset modem by USB");
        return;
      }
      toast.error("Failed to reset modem by USB");
    } finally {
      setUsbLoading(false);
    }
  };

  return (
    <main className="flex-1 flex flex-col min-h-screen px-12 py-10 overflow-y-auto">
      <header className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between mb-10">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight mb-1">
            Modems
          </h2>
          <p className="text-gray-400 text-base">
            Admin view and management of modems
          </p>
        </div>
        <div className="flex gap-6">
          <select
            className="bg-[#23293a] border-none rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#ff7043]"
            value={sortOption}
            onChange={(e) => setSortOption(e.target.value)}
          >
            <option value="">Sort by</option>
            <option value="name-asc">Name (A-Z)</option>
            <option value="name-desc">Name (Z-A)</option>
            <option value="status-asc">Status (Active First)</option>
            <option value="status-desc">Status (Inactive First)</option>
          </select>
        </div>
        <form
          className="flex flex-col md:flex-row gap-6 md:gap-3 w-full md:w-auto"
          onSubmit={handleSearch}
        >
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
          {/* <button
              type='button'
              onClick={handleAdd}
              className='bg-green-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-700 transition ml-4'
            >
              Add Modem
            </button> */}
        </form>
      </header>
      <div className="mb-6">
        <div className="flex border-b border-[#23293a]">
          <button
            className={`py-3 px-6 font-medium text-base transition-colors ${
              activeTab === "active"
                ? "border-b-2 border-[#ff7043] text-[#ff7043]"
                : "text-gray-400 hover:text-white"
            }`}
            onClick={() => setActiveTab("active")}
          >
            Active Modems
          </button>
          <button
            className={`py-3 px-6 font-medium text-base transition-colors ${
              activeTab === "archived"
                ? "border-b-2 border-[#ff7043] text-[#ff7043]"
                : "text-gray-400 hover:text-white"
            }`}
            onClick={() => setActiveTab("archived")}
          >
            Archived Modems
          </button>

          <button
            type="button"
            onClick={handleAchieveSelected}
            className="ml-auto bg-[#ff7043] text-white px-4 py-2 rounded-lg font-semibold hover:bg-[#ff5722] transition"
          >
            {activeTab === "active" ? "Archive Selected" : "Unarchive Selected"}
          </button>
        </div>
      </div>
      <section className="flex-1 bg-[#181d28]/70 rounded-2xl shadow-xl p-8 border border-[#23293a] min-h-[300px] flex flex-col">
        {error && <span className="text-red-400 text-lg mb-4">{error}</span>}
        {loading ? (
          <span className="text-gray-400 text-lg">Loading modems...</span>
        ) : (
          <AdminModemTable
            setSelectedModems={setSelectedModems}
            selectedModems={selectedModems}
            loading={usbLoading}
            modems={filteredModems}
            onViewDetails={setViewDetails}
            onDelete={handleDelete}
            onReboot={handleReboot}
            onAchieve={handleAchieve}
            onResetByUsb={handleResetByUsb}
            isArchived={activeTab === "archived"}
          />
        )}
      </section>
      <Modal open={showForm} onClose={() => setShowForm(false)}>
        <AdminModemForm
          initial={editModem}
          onSave={handleSave}
          onCancel={() => setShowForm(false)}
        />
      </Modal>
      <ModemDetailsModal
        modem={viewDetails}
        open={!!viewDetails}
        onClose={() => setViewDetails(null)}
      />
    </main>
  );
}
