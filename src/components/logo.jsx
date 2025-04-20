import { cn } from "@/lib/utils";
import Link from 'next/link';

export function Logo({ className, variant = "full" }) {
  return (
    <Link href="/" className={cn("flex items-center -ml-16", className)}>
      <img
        src="/lovable-uploads/Xen-l.png"
        alt="PROXYMARKET"
        className={cn(
          "h-64 -mr-6",
          variant === "icon" && "w-8",
          variant === "full" && "w-auto"
        )}
      />
    </Link>
  );
}
