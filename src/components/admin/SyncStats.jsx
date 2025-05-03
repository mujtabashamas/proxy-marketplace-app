import React from 'react';

export default function SyncStats({ stats }) {
  return (
    <div className='grid grid-cols-1 md:grid-cols-3 gap-6 mb-10'>
      {/* Servers Stats */}
      <div className='bg-[#1e2233] rounded-2xl border border-[#23293a] p-8 shadow-lg'>
        <div className='flex items-center justify-between'>
          <h3 className='text-gray-200 font-bold text-xl'>Servers</h3>
          <span className='text-gray-400 text-lg font-medium'>
            Total: {stats?.servers?.total || 0}
          </span>
        </div>
        <div className='mt-4 space-y-2'>
          <div className='flex items-center justify-between text-base'>
            <span className='text-gray-400'>Processed</span>
            <span className='text-green-400 font-semibold'>
              {stats?.servers?.processed || 0}
            </span>
          </div>
          <div className='flex items-center justify-between text-base'>
            <span className='text-gray-400'>Errors</span>
            <span className='text-red-400 font-semibold'>
              {stats?.servers?.errors?.length || 0}
            </span>
          </div>
        </div>
      </div>

      {/* Modems Stats */}
      <div className='bg-[#1e2233] rounded-2xl border border-[#23293a] p-8 shadow-lg'>
        <div className='flex items-center justify-between'>
          <h3 className='text-gray-200 font-bold text-xl'>Modems</h3>
          <span className='text-gray-400 text-lg font-medium'>
            Total: {stats?.modems?.total || 0}
          </span>
        </div>
        <div className='mt-4 space-y-2'>
          <div className='flex items-center justify-between text-base'>
            <span className='text-gray-400'>Created</span>
            <span className='text-green-400 font-semibold'>
              {stats?.modems?.created || 0}
            </span>
          </div>
          <div className='flex items-center justify-between text-base'>
            <span className='text-gray-400'>Updated</span>
            <span className='text-blue-400 font-semibold'>{stats?.modems?.updated || 0}</span>
          </div>
          <div className='flex items-center justify-between text-base'>
            <span className='text-gray-400'>Errors</span>
            <span className='text-red-400 font-semibold'>
              {stats?.modems?.errors?.length || 0}
            </span>
          </div>
        </div>
      </div>

      {/* Ports Stats */}
      <div className='bg-[#1e2233] rounded-2xl border border-[#23293a] p-8 shadow-lg'>
        <div className='flex items-center justify-between'>
          <h3 className='text-gray-200 font-bold text-xl'>Ports</h3>
          <span className='text-gray-400 text-lg font-medium'>
            Total: {stats?.ports?.total || 0}
          </span>
        </div>
        <div className='mt-4 space-y-2'>
          <div className='flex items-center justify-between text-base'>
            <span className='text-gray-400'>Created</span>
            <span className='text-green-400 font-semibold'>{stats?.ports?.created || 0}</span>
          </div>
          <div className='flex items-center justify-between text-base'>
            <span className='text-gray-400'>Updated</span>
            <span className='text-blue-400 font-semibold'>{stats?.ports?.updated || 0}</span>
          </div>
          <div className='flex items-center justify-between text-base'>
            <span className='text-gray-400'>Errors</span>
            <span className='text-red-400 font-semibold'>
              {stats?.ports?.errors?.length || 0}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
