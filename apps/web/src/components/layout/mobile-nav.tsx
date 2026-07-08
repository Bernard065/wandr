"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { clsx } from "clsx";

const MOBILE_NAV = [
  { href: "/dashboard/map",     icon: "🗺", label: "Map"     },
  { href: "/dashboard/trips",   icon: "🧳", label: "Trips"   },
  { href: "/dashboard/gallery", icon: "📷", label: "Gallery" },
  { href: "/dashboard/stats",   icon: "📊", label: "Stats"   },
  { href: "/dashboard/settings",icon: "⚙",  label: "More"    },
];

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t border-black/[0.09] flex z-40 pb-safe">
      {MOBILE_NAV.map(({ href, icon, label }) => {
        const active = pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={clsx(
              "flex-1 flex flex-col items-center gap-1 py-2.5 text-xs transition-colors",
              active ? "text-[#1C3A2B] font-medium" : "text-[#8DA898]"
            )}
          >
            <span className="text-xl leading-none">{icon}</span>
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
