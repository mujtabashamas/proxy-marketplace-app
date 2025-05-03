import React from 'react';

export default function AdminServerTable({ servers, onEdit, onDelete }) {
  return (
    <div className='overflow-x-auto rounded-lg border border-[#23293a] bg-[#1e2233]'>
      <table className='min-w-full divide-y divide-[#23293a]'>
        <thead className='bg-[#23293a]'>
          <tr>
            <th className='px-4 py-3 text-left'>Server Name</th>
            <th className='px-4 py-3 text-left'>URL</th>
            <th className='px-4 py-3 text-left'>Status</th>
            <th className='px-4 py-3 text-left'>Last Ping</th>
            <th className='px-4 py-3 text-left'>Created At</th>
            <th className='px-4 py-3 text-left'>Modems</th>
            <th className='px-4 py-3 text-left'>Actions</th>
          </tr>
        </thead>
        <tbody>
          {servers?.length === 0 && (
            <tr>
              <td colSpan={7} className='px-4 py-6 text-center text-gray-400'>
                No servers found.
              </td>
            </tr>
          )}
          {servers?.map((server) => (
            <tr
              key={server._id}
              className='hover:bg-[#23293a]/70 transition-colors'
            >
              <td className='px-4 py-2 whitespace-nowrap'>{server.name}</td>
              <td className='px-4 py-2 whitespace-nowrap'>{server.url}</td>
              <td className='px-4 py-2 whitespace-nowrap'>
                <span
                  className={`px-2 py-1 rounded text-xs font-bold ${
                    server.status === 'online'
                      ? 'bg-green-700 text-green-200'
                      : 'bg-red-700 text-red-200'
                  }`}
                >
                  {server.status}
                </span>
              </td>
              <td className='px-4 py-2 whitespace-nowrap'>
                {new Date(server.lastPing).toLocaleString()}
              </td>
              <td className='px-4 py-2 whitespace-nowrap'>
                {new Date(server.createdAt).toLocaleString()}
              </td>
              <td className='px-4 py-2 whitespace-nowrap'>
                {server.modems.length}
              </td>
              <td className='px-4 py-2 whitespace-nowrap flex gap-2'>
                <button
                  onClick={() => onEdit(server)}
                  className='bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-md text-xs font-semibold transition'
                >
                  Edit
                </button>
                <button
                  onClick={() => onDelete(server)}
                  className='bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded-md text-xs font-semibold transition'
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
