"use client";

import { useState } from "react";
import { useStatistics } from "@/hooks/use-statistics";
import { formatCurrency, formatDistance } from "@wandr/utils";

type Period = "all" | "2024" | "2023";

const MONTHS = ["J","F","M","A","M","J","J","A","S","O","N","D"];
const BARS   = [20, 35, 100, 25, 15, 60, 45, 80, 55, 20, 10, 40]; // demo

const METRICS = [
  { emoji: "🥾", label: "Total hiking distance", value: "142 km"     },
  { emoji: "⛰️", label: "Highest altitude",      value: "4,985 m"   },
  { emoji: "📏", label: "Total distance",         value: "38,400 km" },
  { emoji: "📸", label: "Photos together",        value: "342"       },
  { emoji: "💸", label: "Total spent",            value: "$4,820"    },
  { emoji: "📅", label: "Days travelled",         value: "68"        },
  { emoji: "🏙️", label: "Cities visited",        value: "31"        },
  { emoji: "🏕️", label: "National parks",        value: "9"         },
];

export function StatsView() {
  const [period, setPeriod] = useState<Period>("all");
  const { data, isLoading } = useStatistics();
  const stats = data?.data;

  return (
    <div className="flex flex-col h-full">
      {/* Topbar */}
      <header className="flex items-center justify-between px-4 py-4 bg-white border-b border-black/[0.09] shrink-0">
        <h1 className="text-[15px] font-medium text-[#1A2E1F]">Statistics</h1>
        <div className="flex border border-black/10 rounded-lg overflow-hidden">
          {(["all", "2024", "2023"] as Period[]).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`text-[10px] px-2.5 py-1.5 transition-colors ${
                period === p
                  ? "bg-[#1C3A2B] text-white"
                  : "text-[#4A6357] hover:bg-[#F7F4F0]"
              }`}
            >
              {p === "all" ? "All time" : p}
            </button>
          ))}
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {/* Hero cards */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-[#1C3A2B] rounded-xl p-4">
            <p className="text-2xl font-medium text-white font-voice">
              {isLoading ? "…" : stats?.countriesVisited ?? 14}
            </p>
            <p className="text-[10px] text-white/50 mt-1">countries visited</p>
            <p className="text-[9px] text-[#D4A843] mt-1.5">+3 this year</p>
          </div>
          <div className="bg-[#4A7C59] rounded-xl p-4">
            <p className="text-2xl font-medium text-white font-voice">
              {isLoading ? "…" : stats?.tripsCompleted ?? 8}
            </p>
            <p className="text-[10px] text-white/50 mt-1">trips completed</p>
            <p className="text-[9px] text-white/60 mt-1.5">avg 8.5 days each</p>
          </div>
        </div>

        {/* Trips per month chart */}
        <div className="bg-white rounded-xl border border-black/[0.09] p-4">
          <p className="text-[10px] font-medium text-[#8DA898] uppercase tracking-widest mb-3">
            Trips per month
          </p>
          <div className="flex items-end gap-1.5 h-20">
            {BARS.map((h, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                <div
                  className="w-full rounded-t-[3px] transition-all"
                  style={{
                    height: `${h}%`,
                    background: h === 100 ? "#D4A843" : "#4A7C59",
                  }}
                />
                <span className="text-[8px] text-[#8DA898]">{MONTHS[i]}</span>
              </div>
            ))}
          </div>
        </div>

        {/* All-time records list */}
        <div className="bg-white rounded-xl border border-black/[0.09] p-4">
          <p className="text-[10px] font-medium text-[#8DA898] uppercase tracking-widest mb-3">
            All-time records
          </p>
          <div className="space-y-0">
            {METRICS.map(({ emoji, label, value }, i) => (
              <div
                key={label}
                className={`flex items-center justify-between py-2.5 ${
                  i < METRICS.length - 1 ? "border-b border-black/[0.06]" : ""
                }`}
              >
                <span className="text-xs text-[#4A6357]">
                  {emoji} {label}
                </span>
                <span className="text-xs font-medium text-[#1A2E1F]">{value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* AI insight card */}
        <div
          className="rounded-xl p-4 flex items-start gap-3"
          style={{ background: "linear-gradient(135deg,#1C3A2B,#2D5A3D)" }}
        >
          <span className="text-xl">✨</span>
          <div>
            <p className="text-xs font-medium text-white mb-1">Travel insight</p>
            <p className="text-[11px] text-white/65 leading-relaxed">
              You travel most in March and August, and your highest spend destinations are in East Africa. Consider booking Zanzibar in low season for 30% savings.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
