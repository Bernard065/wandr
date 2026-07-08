"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api, setAccessToken } from "@/lib/api";

interface Toggle {
  label: string;
  icon: string;
  key: string;
}

const NOTIF_TOGGLES: Toggle[] = [
  { label: "Push notifications",    icon: "🔔", key: "push"        },
  { label: "Anniversary reminders", icon: "🗓", key: "anniversary" },
  { label: "On this day memories",  icon: "⏰", key: "otd"         },
];

const PRIVACY_ITEMS = [
  { label: "Default trip visibility", icon: "🔒", meta: "Private — only you and partner" },
  { label: "Two-factor authentication", icon: "🛡", badge: "enabled" },
  { label: "Export my data", icon: "⬇", action: true },
];

export function SettingsView() {
  const router = useRouter();
  const [toggles, setToggles] = useState<Record<string, boolean>>({
    push: true, anniversary: true, otd: true,
  });

  function flip(key: string) {
    setToggles((prev: Record<string, boolean>) => ({ ...prev, [key]: !prev[key] }));
  }

  async function handleSignOut() {
    await api.post("/auth/logout").catch(() => {});
    setAccessToken(null);
    router.push("/login");
  }

  return (
    <div className="flex flex-col h-full">
      <header className="px-4 py-4 bg-white border-b border-black/[0.09] shrink-0">
        <h1 className="text-[15px] font-medium text-[#1A2E1F]">Settings</h1>
      </header>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {/* Profile card */}
        <div className="bg-white rounded-xl border border-black/[0.09] p-5 text-center">
          <div className="w-16 h-16 rounded-full bg-[#1C3A2B] flex items-center justify-center text-2xl font-medium text-white font-voice mx-auto">
            B
          </div>
          <p className="text-[15px] font-medium text-[#1A2E1F] mt-3">Bernard M.</p>
          <p className="text-[11px] text-[#8DA898] mt-0.5">bernard@wandr.app</p>
          <div className="inline-flex items-center gap-1.5 mt-2 text-[10px] bg-[#FAEAED] text-[#C2697A] px-3 py-1 rounded-full">
            ❤ Linked with Amara
          </div>
        </div>

        {/* Profile actions */}
        <div className="bg-white rounded-xl border border-black/[0.09] divide-y divide-black/[0.06]">
          {[
            { icon: "👤", label: "Edit profile"    },
            { icon: "❤", label: "Couple profile"  },
            { icon: "📷", label: "Change avatar"   },
          ].map(({ icon, label }) => (
            <button
              key={label}
              className="w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-[#F7F4F0] transition-colors"
            >
              <span className="text-lg w-7 text-center">{icon}</span>
              <span className="flex-1 text-[12px] font-medium text-[#1A2E1F]">{label}</span>
              <span className="text-[#8DA898] text-sm">›</span>
            </button>
          ))}
        </div>

        {/* Notifications */}
        <p className="text-[10px] font-medium text-[#8DA898] uppercase tracking-widest px-1">
          Notifications
        </p>
        <div className="bg-white rounded-xl border border-black/[0.09] divide-y divide-black/[0.06]">
          {NOTIF_TOGGLES.map(({ icon, label, key }) => (
            <div key={key} className="flex items-center gap-3 px-4 py-3.5">
              <span className="text-lg w-7 text-center">{icon}</span>
              <span className="flex-1 text-[12px] font-medium text-[#1A2E1F]">{label}</span>
              <button
                onClick={() => flip(key)}
                className={`w-10 h-5 rounded-full transition-colors relative ${
                  toggles[key] ? "bg-[#4A7C59]" : "bg-black/20"
                }`}
              >
                <div
                  className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all ${
                    toggles[key] ? "left-5" : "left-0.5"
                  }`}
                />
              </button>
            </div>
          ))}
        </div>

        {/* Privacy */}
        <p className="text-[10px] font-medium text-[#8DA898] uppercase tracking-widest px-1">
          Privacy and data
        </p>
        <div className="bg-white rounded-xl border border-black/[0.09] divide-y divide-black/[0.06]">
          {PRIVACY_ITEMS.map(({ icon, label, meta, badge, action }) => (
            <div key={label} className="flex items-center gap-3 px-4 py-3.5">
              <span className="text-lg w-7 text-center">{icon}</span>
              <div className="flex-1 min-w-0">
                <p className="text-[12px] font-medium text-[#1A2E1F]">{label}</p>
                {meta && <p className="text-[9px] text-[#8DA898] mt-0.5">{meta}</p>}
              </div>
              {badge && (
                <span className="text-[9px] bg-[#E1F5EE] text-[#085041] px-2 py-0.5 rounded-full font-medium">
                  {badge}
                </span>
              )}
              {(action || !badge) && !meta?.length && (
                <span className="text-[#8DA898] text-sm">›</span>
              )}
              {(meta || action) && !badge && (
                <span className="text-[#8DA898] text-sm">›</span>
              )}
            </div>
          ))}
        </div>

        {/* Subscription */}
        <p className="text-[10px] font-medium text-[#8DA898] uppercase tracking-widest px-1">
          Account
        </p>
        <div className="bg-white rounded-xl border border-black/[0.09] divide-y divide-black/[0.06]">
          <div className="flex items-center gap-3 px-4 py-3.5">
            <span className="text-lg w-7 text-center">⭐</span>
            <div className="flex-1">
              <p className="text-[12px] font-medium text-[#1A2E1F]">Subscription</p>
              <p className="text-[9px] text-[#8DA898] mt-0.5">Couple plan · $7.99/mo</p>
            </div>
            <span className="text-[9px] bg-[#FFF3CF] text-[#633806] px-2 py-0.5 rounded-full font-medium">
              active
            </span>
          </div>
          <button
            onClick={handleSignOut}
            className="w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-[#FEF5F5] transition-colors"
          >
            <span className="text-lg w-7 text-center">🚪</span>
            <span className="flex-1 text-[12px] font-medium text-[#C2697A]">Sign out</span>
          </button>
        </div>
      </div>
    </div>
  );
}
