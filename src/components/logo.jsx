import { cn } from "@/lib/utils";
import Link from 'next/link';

export function Logo({ className, variant = "full" }) {
  return (
    <Link href="/" className={cn("flex items-center", className)}>
      <img
        src="/lovable-uploads/00000000-0000-0000-0000-000000000000.png"
        alt="PROXYMARKET"
        className={cn(
          "h-8",
          variant === "icon" && "w-8",
          variant === "full" && "w-auto"
        )}
      />
    </Link>
  );
}
