import React from 'react';

export default function AdminServerTable({ servers, onEdit, onDelete }) {
  return (
    <div className='overflow-x-auto rounded-2xl border border-[#23293a] bg-[#1e2233] shadow-lg p-6 my-6'>
      <table className='min-w-full divide-y divide-[#23293a] rounded-xl overflow-hidden text-base'>
        <thead className='bg-[#23293a]'>
          <tr>
            <th className='px-7 py-5 text-left font-semibold text-lg'>Server Name</th>
            <th className='px-7 py-5 text-left font-semibold text-lg'>URL</th>
            <th className='px-7 py-5 text-left font-semibold text-lg'>Status</th>
            <th className='px-7 py-5 text-left font-semibold text-lg'>Last Ping</th>
            <th className='px-7 py-5 text-left font-semibold text-lg'>Created At</th>
            <th className='px-7 py-5 text-left font-semibold text-lg'>Modems</th>
            <th className='px-7 py-5 text-left font-semibold text-lg'>Actions</th>
          </tr>
        </thead>
        <tbody>
          {servers?.length === 0 && (
            <tr>
              <td colSpan={7} className='px-7 py-12 text-center text-gray-400 text-xl'>
                No servers found.
              </td>
            </tr>
          )}
          {servers?.map((server, idx) => (
            <tr
              key={server._id}
              className={`transition-colors ${idx % 2 === 0 ? 'bg-[#23293a]/40' : 'bg-[#1e2233]'} hover:bg-[#23293a]/70`}
            >
              <td className='px-7 py-4 whitespace-nowrap align-middle text-base'>{server.name}</td>
              <td className='px-7 py-4 whitespace-nowrap align-middle text-base'>{server.url}</td>
              <td className='px-7 py-4 whitespace-nowrap align-middle text-base'>
                <span
                  className={`px-2 py-1 rounded text-sm font-bold ${
                    server.status === 'online'
                      ? 'bg-green-700 text-green-200'
                      : 'bg-red-700 text-red-200'
                  }`}
                >
                  {server.status}
                </span>
              </td>
              <td className='px-7 py-4 whitespace-nowrap align-middle text-base'>
                {new Date(server.lastPing).toLocaleString()}
              </td>
              <td className='px-7 py-4 whitespace-nowrap align-middle text-base'>
                {new Date(server.createdAt).toLocaleString()}
              </td>
              <td className='px-7 py-4 whitespace-nowrap align-middle text-base'>
                {server.modems.length}
              </td>
              <td className='px-7 py-4 whitespace-nowrap align-middle text-base'>
                <div className='flex gap-3 justify-center'>
                  <button
                    onClick={() => onEdit(server)}
                    className='bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-semibold transition shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400'
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => onDelete(server)}
                    className='bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-semibold transition shadow-sm focus:outline-none focus:ring-2 focus:ring-red-400'
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
