import React from 'react';

export default function SyncStats({ stats }) {
  return (
    <div className='grid grid-cols-1 md:grid-cols-3 gap-6 mb-10'>
      <div className='bg-[#1e2233] rounded-2xl border border-[#23293a] p-8 shadow-lg flex flex-col items-center justify-center min-h-[140px]'>
        <span className='text-gray-400 text-xl mb-2'>Total Servers</span>
        <span className='text-5xl font-extrabold text-white'>{stats?.totalServers ?? 0}</span>
      </div>
      <div className='bg-[#1e2233] rounded-2xl border border-[#23293a] p-8 shadow-lg flex flex-col items-center justify-center min-h-[140px]'>
        <span className='text-gray-400 text-xl mb-2'>Total Modems</span>
        <span className='text-5xl font-extrabold text-white'>{stats?.totalModems ?? 0}</span>
      </div>
      <div className='bg-[#1e2233] rounded-2xl border border-[#23293a] p-8 shadow-lg flex flex-col items-center justify-center min-h-[140px]'>
        <span className='text-gray-400 text-xl mb-2'>Total Ports</span>
        <span className='text-5xl font-extrabold text-white'>{stats?.totalDigitalProducts ?? 0}</span>
      </div>
    </div>
  );
}
