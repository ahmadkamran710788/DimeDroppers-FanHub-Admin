import Image from "next/image";
import { Search } from "lucide-react";
import { cn } from "@/utils/cn";

interface SearchInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  className?: string;
  // "light" (default): white field. "dark": translucent field on dark cards.
  variant?: "light" | "dark";
}

// Full-height search field with a leading magnifier (Schedule and Teams list toolbars).
export default function SearchInput({ className, placeholder = "Search", variant = "light", ...props }: SearchInputProps) {
  const dark = variant === "dark";
  return (
    <div className={cn("relative w-full", className)}>
      {dark ? (
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 pointer-events-none text-white/70" />
      ) : (
        // Figma "input-base": the 24px magnifier 16px in from the outer edge (2px border + 14px padding).
        <Image
          src="/icons/icon-search.svg"
          alt=""
          width={24}
          height={24}
          className="absolute left-4 top-1/2 -translate-y-1/2 size-6 pointer-events-none"
        />
      )}
      <input
        type="search"
        placeholder={placeholder}
        className={cn(
          "h-12 w-full rounded-[8px] text-base focus:outline-none focus:ring-2 focus:ring-steel-blue",
          dark
            ? "pl-12 pr-4 bg-white/[0.06] border border-white/15 text-white placeholder:text-white/50"
            : // 2px border inside the 48px height; text 8px after the icon (16 + 24 + 8 = 48 from the outer edge).
              "pl-[46px] pr-[14px] border-2 border-[#0b1c2d1c] bg-white font-medium leading-6 text-midnight-navy shadow-[inset_0px_1px_0px_0px_#ffffff29] placeholder:text-midnight-navy/60"
        )}
        {...props}
      />
    </div>
  );
}
