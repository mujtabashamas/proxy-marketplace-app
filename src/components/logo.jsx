import { cn } from '@/lib/utils';
import Link from 'next/link';

export function Logo({ className, variant = 'full', showText = true }) {
  return (
    <Link href='/' className={cn('flex items-center h-16', className)}>
      <img
        src='/lovable-uploads/logo3.png'
        alt='PROXYMARKET'
        className={cn(
          'h-13', // Changed from h-18 to h-auto for better aspect ratio
          variant === 'icon' && 'w-32 h-32', // Icon variant

          variant === 'full' && 'object-left', // Full variant

          variant === 'full' && ' w-[auto] object-contain' // Increased width
        )}
      />
      {showText && variant === 'full' && (
        <span className='ml-2 text-2xl font-bold'>ProxyMarket</span>
      )}
    </Link>
  );
}
