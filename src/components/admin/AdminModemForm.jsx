import React, { useState, useEffect } from 'react';

export default function AdminModemForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState({
    imei: '',
    nick: '',
    ...initial,
  });

  useEffect(() => {
    setForm({
      imei: '',
      nick: '',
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
      className='flex flex-col gap-4 bg-[#23293a] p-6 rounded-2xl border border-[#23293a] w-full max-w-md'
    >
      <h2 className='text-xl font-semibold text-white mb-2'>
        {initial ? 'Edit Modem' : 'Add New Modem'}
      </h2>

      <label className='flex flex-col gap-1'>
        <span className='text-gray-300'>IMEI</span>
        <input
          name='imei'
          value={form.imei}
          onChange={handleChange}
          className='bg-[#181d28] border-none rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none'
          placeholder='Enter IMEI number'
          required
        />
      </label>

      <label className='flex flex-col gap-1'>
        <span className='text-gray-300'>Nickname</span>
        <input
          name='nick'
          value={form.nick}
          onChange={handleChange}
          className='bg-[#181d28] border-none rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none'
          placeholder='Enter modem nickname'
          required
        />
      </label>

      <div className='flex gap-4 mt-2'>
        <button
          type='submit'
          className='bg-[#ff7043] text-white px-4 py-2 rounded-lg font-semibold hover:bg-[#ff5722] transition'
        >
          {initial ? 'Update' : 'Create'}
        </button>
        <button
          type='button'
          onClick={onCancel}
          className='bg-gray-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-gray-700 transition'
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
