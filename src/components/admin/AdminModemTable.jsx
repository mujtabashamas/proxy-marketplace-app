import React from 'react';

export default function AdminModemTable({ modems }) {
  return (
    <div className='overflow-x-auto rounded-lg border border-[#23293a] bg-[#1e2233]'>
      <table className='min-w-full divide-y divide-[#23293a]'>
        <thead className='bg-[#23293a]'>
          <tr>
            <th className='px-4 py-3 text-left'>IMEI</th>
            <th className='px-4 py-3 text-left'>Nick</th>
            <th className='px-4 py-3 text-left'>Model</th>
            <th className='px-4 py-3 text-left'>Status</th>
            <th className='px-4 py-3 text-left'>Network</th>
            <th className='px-4 py-3 text-left'>Signal</th>
            <th className='px-4 py-3 text-left'>IP</th>
            <th className='px-4 py-3 text-left'>Proxies</th>
            <th className='px-4 py-3 text-left'>Actions</th>
          </tr>
        </thead>
        <tbody>
          {modems?.length === 0 && (
            <tr>
              <td colSpan={9} className='px-4 py-6 text-center text-gray-400'>
                No modems found.
              </td>
            </tr>
          )}
          {modems?.map((modem) => (
            <tr
              key={modem._id}
              className='hover:bg-[#23293a]/70 transition-colors'
            >
              <td className='px-4 py-2 whitespace-nowrap'>{modem.imei}</td>
              <td className='px-4 py-2 whitespace-nowrap'>{modem.nick}</td>
              <td className='px-4 py-2 whitespace-nowrap'>
                {modem.modem_details?.MODEL || '--'}
              </td>
              <td className='px-4 py-2 whitespace-nowrap'>
                <span
                  className={`px-2 py-1 rounded text-xs font-bold ${
                    modem.net_details?.ConnectionStatus?.includes('OK')
                      ? 'bg-green-700 text-green-200'
                      : 'bg-red-700 text-red-200'
                  }`}
                >
                  {modem.net_details?.ConnectionStatus?.split(',')[0] || '--'}
                </span>
              </td>
              <td className='px-4 py-2 whitespace-nowrap'>
                {modem.net_details?.CurrentNetworkType || '--'}
              </td>
              <td className='px-4 py-2 whitespace-nowrap'>
                {modem.net_details?.SIGNAL_STRENGTH || '--'}
              </td>
              <td className='px-4 py-2 whitespace-nowrap'>
                {modem.net_details?.EXT_IP || '--'}
              </td>
              <td className='px-4 py-2 whitespace-nowrap'>
                {modem.proxies?.length || 0}
              </td>
              <td className='px-4 py-2 whitespace-nowrap flex gap-2'>
                <button
                  onClick={() => onEdit(modem)}
                  className='bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-md text-xs font-semibold transition'
                >
                  Edit
                </button>
                <button
                  onClick={() => onDelete(modem)}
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
