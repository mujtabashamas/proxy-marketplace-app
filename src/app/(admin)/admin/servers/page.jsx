'use client';
import React, { useEffect, useState } from 'react';
import AdminSidebar from '@/components/admin/AdminSidebar';
import AdminServerTable from '@/components/admin/AdminServerTable';
import AdminServerForm from '@/components/admin/AdminServerForm';
import Modal from '@/components/common/Modal';
import SyncStats from '@/components/admin/SyncStats';
import {
  getAdminServers,
  createAdminServer,
  updateAdminServer,
  deleteAdminServer,
  getAdminServerSync,
} from '@/lib/api-clients/admin';

export default function AdminUserPage() {
  const [servers, setServers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editServer, setEditServer] = useState(null);
  const [search, setSearch] = useState('');
  const [syncData, setSyncData] = useState(null);

  useEffect(() => {
    fetchServers();
    fetchSyncData();
    // eslint-disable-next-line
  }, []);

  async function fetchServers() {
    setLoading(true);
    setError(null);
    try {
      const params = {};
      if (search) params.q = search;
      const data = await getAdminServers(params);
      setServers(data?.data || []);
    } catch (e) {
      setError('Failed to load servers');
    } finally {
      setLoading(false);
    }
  }

  async function fetchSyncData() {
    setLoading(true);
    try {
      const data = await getAdminServerSync();
      setSyncData(data?.data);
      console.log(data?.data);
    } catch (e) {
      setError('Failed to sync servers');
    } finally {
      setLoading(false);
    }
  }

  const handleAdd = () => {
    setEditServer(null);
    setShowForm(true);
  };

  const handleEdit = (server) => {
    setEditServer(server);
    setShowForm(true);
  };

  const handleDelete = async (server) => {
    if (!window.confirm('Are you sure you want to delete this server?')) return;
    setLoading(true);
    try {
      await deleteAdminServer(server._id);
      fetchServers();
    } catch (e) {
      setError('Failed to delete server');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchServers(search.trim());
  };

  const handleSave = async (form) => {
    setLoading(true);
    try {
      if (editServer) {
        await updateAdminServer({ id: editServer._id, ...form });
      } else {
        await createAdminServer(form);
      }
      setShowForm(false);
      fetchServers();
    } catch (e) {
      setError('Failed to save server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='flex h-screen w-screen bg-gradient-to-br from-[#181d28] to-[#23293a] text-white overflow-hidden'>
      <AdminSidebar />
      <main className='flex-1 flex flex-col min-h-screen px-12 py-10 overflow-y-auto'>
        <header className='flex items-center justify-between mb-10'>
          <div>
            <h2 className='text-3xl font-extrabold tracking-tight mb-1'>
              Servers
            </h2>
            <p className='text-gray-400 text-base'>
              Admin view and management of servers
            </p>
          </div>
          <form className='flex gap-3' onSubmit={handleSearch}>
            <input
              type='text'
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder='Search by name or email...'
              className='bg-[#23293a] border-none rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#ff7043]'
            />
            <button
              type='submit'
              className='bg-[#ff7043] text-white px-4 py-2 rounded-lg font-semibold hover:bg-[#ff5722] transition'
            >
              Search
            </button>
            <button
              type='button'
              onClick={handleAdd}
              className='bg-green-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-700 transition ml-4'
            >
              Add Server
            </button>
          </form>
        </header>

        <section className='flex-1 bg-[#181d28]/70 rounded-2xl shadow-xl p-8 border border-[#23293a] min-h-[300px] flex flex-col'>
          {error && <span className='text-red-400 text-lg mb-4'>{error}</span>}
          {loading ? (
            <span className='text-gray-400 text-lg'>Loading servers...</span>
          ) : (
            <>
              <SyncStats stats={syncData} />

              <AdminServerTable
                servers={servers}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            </>
          )}
        </section>
        <Modal open={showForm} onClose={() => setShowForm(false)}>
          <AdminServerForm
            initial={editServer}
            onSave={handleSave}
            onCancel={() => setShowForm(false)}
          />
        </Modal>
      </main>
    </div>
  );
}
