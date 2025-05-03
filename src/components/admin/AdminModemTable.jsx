import React from 'react';

export default function AdminModemTable({ modems, onEdit, onDelete }) {
  return (
    <div className='overflow-x-auto rounded-2xl border border-[#23293a] bg-[#1e2233] shadow-lg p-6 my-6'>
      <table className='min-w-full divide-y divide-[#23293a] rounded-xl overflow-hidden text-base'>
        <thead className='bg-[#23293a]'>
          <tr>
            <th className='px-7 py-5 text-left font-semibold text-lg'>IMEI</th>
            <th className='px-7 py-5 text-left font-semibold text-lg'>Nick</th>
            <th className='px-7 py-5 text-left font-semibold text-lg'>Model</th>
            <th className='px-7 py-5 text-left font-semibold text-lg'>Status</th>
            <th className='px-7 py-5 text-left font-semibold text-lg'>Network</th>
            <th className='px-7 py-5 text-left font-semibold text-lg'>Signal</th>
            <th className='px-7 py-5 text-left font-semibold text-lg'>IP</th>
            <th className='px-7 py-5 text-left font-semibold text-lg'>Proxies</th>
            <th className='px-7 py-5 text-left font-semibold text-lg'>Actions</th>
          </tr>
        </thead>
        <tbody>
          {modems?.length === 0 && (
            <tr>
              <td colSpan={9} className='px-7 py-12 text-center text-gray-400 text-xl'>
                No modems found.
              </td>
            </tr>
          )}
          {modems?.map((modem, idx) => (
            <tr
              key={modem._id}
              className={`transition-colors ${idx % 2 === 0 ? 'bg-[#23293a]/40' : 'bg-[#1e2233]'} hover:bg-[#23293a]/70`}
            >
              <td className='px-7 py-4 whitespace-nowrap align-middle text-base'>{modem.imei}</td>
              <td className='px-7 py-4 whitespace-nowrap align-middle text-base'>{modem.nick}</td>
              <td className='px-7 py-4 whitespace-nowrap align-middle text-base'>
                {modem.modem_details?.MODEL || '--'}
              </td>
              <td className='px-7 py-4 whitespace-nowrap align-middle text-base'>
                <span
                  className={`px-2 py-1 rounded text-sm font-bold ${
                    modem.net_details?.ConnectionStatus?.includes('OK')
                      ? 'bg-green-700 text-green-200'
                      : 'bg-red-700 text-red-200'
                  }`}
                >
                  {modem.net_details?.ConnectionStatus?.split(',')[0] || '--'}
                </span>
              </td>
              <td className='px-7 py-4 whitespace-nowrap align-middle text-base'>
                {modem.net_details?.CurrentNetworkType || '--'}
              </td>
              <td className='px-7 py-4 whitespace-nowrap align-middle text-base'>
                {modem.net_details?.SIGNAL_STRENGTH || '--'}
              </td>
              <td className='px-7 py-4 whitespace-nowrap align-middle text-base'>
                {modem.net_details?.EXT_IP || '--'}
              </td>
              <td className='px-7 py-4 whitespace-nowrap align-middle text-base'>
                {modem.proxies?.length || 0}
              </td>
              <td className='px-7 py-4 whitespace-nowrap align-middle text-base'>
                <div className='flex gap-3 justify-center'>
                  <button
                    onClick={() => onEdit(modem)}
                    className='bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-semibold transition shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400'
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => onDelete(modem)}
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
