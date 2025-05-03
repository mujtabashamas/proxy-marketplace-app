import React from 'react';

export default function SyncStats({ stats }) {
  return (
    <div className='grid grid-cols-1 md:grid-cols-3 gap-4 mb-6'>
      {/* Servers Stats */}
      <div className='bg-[#1e2233] rounded-lg border border-[#23293a] p-4'>
        <div className='flex items-center justify-between'>
          <h3 className='text-gray-300 font-semibold'>Servers</h3>
          <span className='text-gray-400 text-sm'>
            Total: {stats?.servers?.total || 0}
          </span>
        </div>
        <div className='mt-2'>
          <div className='flex items-center justify-between text-sm'>
            <span className='text-gray-400'>Processed</span>
            <span className='text-green-400'>
              {stats?.servers?.processed || 0}
            </span>
          </div>
          <div className='flex items-center justify-between text-sm mt-1'>
            <span className='text-gray-400'>Errors</span>
            <span className='text-red-400'>
              {stats?.servers?.errors?.length || 0}
            </span>
          </div>
        </div>
      </div>

      {/* Modems Stats */}
      <div className='bg-[#1e2233] rounded-lg border border-[#23293a] p-4'>
        <div className='flex items-center justify-between'>
          <h3 className='text-gray-300 font-semibold'>Modems</h3>
          <span className='text-gray-400 text-sm'>
            Total: {stats?.modems?.total || 0}
          </span>
        </div>
        <div className='mt-2'>
          <div className='flex items-center justify-between text-sm'>
            <span className='text-gray-400'>Created</span>
            <span className='text-green-400'>
              {stats?.modems?.created || 0}
            </span>
          </div>
          <div className='flex items-center justify-between text-sm mt-1'>
            <span className='text-gray-400'>Updated</span>
            <span className='text-blue-400'>{stats?.modems?.updated || 0}</span>
          </div>
          <div className='flex items-center justify-between text-sm mt-1'>
            <span className='text-gray-400'>Errors</span>
            <span className='text-red-400'>
              {stats?.modems?.errors?.length || 0}
            </span>
          </div>
        </div>
      </div>

      {/* Ports Stats */}
      <div className='bg-[#1e2233] rounded-lg border border-[#23293a] p-4'>
        <div className='flex items-center justify-between'>
          <h3 className='text-gray-300 font-semibold'>Ports</h3>
          <span className='text-gray-400 text-sm'>
            Total: {stats?.ports?.total || 0}
          </span>
        </div>
        <div className='mt-2'>
          <div className='flex items-center justify-between text-sm'>
            <span className='text-gray-400'>Created</span>
            <span className='text-green-400'>{stats?.ports?.created || 0}</span>
          </div>
          <div className='flex items-center justify-between text-sm mt-1'>
            <span className='text-gray-400'>Updated</span>
            <span className='text-blue-400'>{stats?.ports?.updated || 0}</span>
          </div>
          <div className='flex items-center justify-between text-sm mt-1'>
            <span className='text-gray-400'>Errors</span>
            <span className='text-red-400'>
              {stats?.ports?.errors?.length || 0}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
