import logo from "@kiga/ui/assets/kiga-logo.svg";
import { cn } from "@kiga/ui/lib/utils";

export default function Logo({ className = "h-10" }: { className?: string }) {
  return (
    <span className="flex items-center gap-3 text-lg font-semibold pointer-events-none">
      <span
        role="img"
        aria-label="Kiga"
        className={cn("block aspect-[117/135.56] bg-primary", className)}
        style={{ mask: `url("${logo.src}") center / contain no-repeat` }}
      />
      <span className="pointer-events-none">
        Pro
      </span>
    </span>
  );
}
