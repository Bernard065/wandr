"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { clsx } from "clsx";

const NAV_ITEMS = [
  { href: "/dashboard/map",      icon: "🗺", label: "Map"       },
  { href: "/dashboard/trips",    icon: "🧳", label: "Trips"     },
  { href: "/dashboard/gallery",  icon: "📷", label: "Gallery"   },
  { href: "/dashboard/journal",  icon: "📓", label: "Journal"   },
  { href: "/dashboard/wishlist", icon: "⭐", label: "Wishlist"  },
  { href: "/dashboard/stats",    icon: "📊", label: "Statistics"},
  { href: "/dashboard/explore",  icon: "🧭", label: "Explore"   },
  { href: "/dashboard/settings", icon: "⚙",  label: "Settings"  },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden md:flex flex-col w-56 min-h-screen bg-[#1C3A2B] border-r border-white/10 shrink-0">
      {/* Brand */}
      <div className="px-5 py-6 border-b border-white/10">
        <span className="text-2xl font-bold text-white font-voice">Wandr</span>
        <p className="text-xs text-white/40 mt-0.5">couples travel</p>
      </div>

      {/* Nav links */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {NAV_ITEMS.map(({ href, icon, label }) => {
          const active = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={clsx(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors",
                active
                  ? "bg-white/10 text-white font-medium"
                  : "text-white/55 hover:text-white hover:bg-white/5"
              )}
            >
              <span className="text-base w-5 text-center">{icon}</span>
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Partner indicator */}
      <div className="px-4 pb-5 border-t border-white/10 pt-4">
        <div className="flex items-center gap-2">
          <div className="flex -space-x-2">
            <div className="w-7 h-7 rounded-full bg-[#4A7C59] flex items-center justify-center text-xs font-medium text-white border-2 border-[#1C3A2B]">
              B
            </div>
            <div className="w-7 h-7 rounded-full bg-[#C2697A] flex items-center justify-center text-xs font-medium text-white border-2 border-[#1C3A2B]">
              A
            </div>
          </div>
          <span className="text-xs text-white/40">Bernard &amp; Amara</span>
        </div>
      </div>
    </aside>
  );
}
