import { cn } from '@/lib/utils';
import Link from 'next/link';

export function Logo({ className, variant = 'full' }) {
  return (
    <Link href='/' className={cn('flex items-center h-16', className)}>
      <img
        src='/lovable-uploads/logo3.png'
        alt='PROXYMARKET'
        className={cn(
          'h-18',  // Changed from h-18 to h-auto for better aspect ratio
          variant === 'icon' && 'w-32 h-32', // Icon variant
          // variant === 'full' && 'w-32 h-32', // Full variant
          // variant === 'full' && 'h-auto', // Full variant
          // variant === 'full' && 'max-h-16', // Full variant
          // variant === 'full' && 'max-w-[auto]', // Full variant
          // variant === 'full' && 'object-cover', // Full variant
          // variant === 'full' && 'object-center', // Full variant
          // variant === 'full' && 'object-top', // Full variant
          variant === 'full' && 'object-left', // Full variant
          // variant === 'full' && 'object-right', // Full variant
          // variant === 'full' && 'object-bottom', // Full variant
          // variant === 'full' && 'object-fill', // Full variant
          // variant === 'full' && 'object-scale-down', // Full variant
          // variant === 'full' && 'object-none', // Full variant
          // variant === 'full' && 'object-contain', // Full variant
          // variant === 'full' && 'object-cover', // Full variant
          // variant === 'full' && 'object-center', // Full variant
          // variant === 'full' && 'object-top', // Full variant
          variant === 'full' && ' w-[auto] object-contain', // Increased width
        )}
      />
    </Link>
  );
}