"use client";

import { useState } from "react";

type Filter = "all" | "hikes" | "beaches" | "cities";

const TRIPS = [
  {
    id: "e1",
    name: "Kyoto in sakura season",
    user: "Sarah K.",
    saves: 156,
    days: 10,
    country: "Japan",
    photos: 84,
    bg: "#2d1b4e",
    emoji: "🗾",
    tags: ["culture", "spring"],
  },
  {
    id: "e2",
    name: "Norwegian fjords road trip",
    user: "Tom and Lara",
    saves: 98,
    days: 14,
    country: "Norway",
    photos: 210,
    bg: "#1a3a4a",
    emoji: "🇳🇴",
    tags: ["nature", "driving"],
  },
  {
    id: "e3",
    name: "Morocco desert and medinas",
    user: "Aicha B.",
    saves: 74,
    days: 9,
    country: "Morocco",
    photos: 132,
    bg: "#3a1a0a",
    emoji: "🇲🇦",
    tags: ["culture", "desert"],
  },
  {
    id: "e4",
    name: "Seychelles island hopping",
    user: "Mark and Priya",
    saves: 44,
    days: 7,
    country: "Seychelles",
    photos: 98,
    bg: "#0a2a3a",
    emoji: "🇸🇨",
    tags: ["beach", "couples"],
  },
  {
    id: "e5",
    name: "Patagonia W circuit trek",
    user: "Luis M.",
    saves: 211,
    days: 21,
    country: "Chile",
    photos: 340,
    bg: "#1a2a3a",
    emoji: "🇨🇱",
    tags: ["hike", "nature"],
  },
  {
    id: "e6",
    name: "Amalfi Coast by boat",
    user: "Elena R.",
    saves: 88,
    days: 8,
    country: "Italy",
    photos: 176,
    bg: "#1a1a5a",
    emoji: "🇮🇹",
    tags: ["beach", "food"],
  },
];

export function ExploreView() {
  const [filter, setFilter] = useState<Filter>("all");
  const [saved, setSaved] = useState<Set<string>>(new Set());

  const FILTER_LABELS: Record<Filter, string> = {
    all: "All", hikes: "⛰️ Hikes", beaches: "🏖️ Beaches", cities: "🌆 Cities",
  };

  const filtered = TRIPS.filter((t) => {
    if (filter === "all") return true;
    if (filter === "hikes")   return t.tags.includes("hike");
    if (filter === "beaches") return t.tags.includes("beach");
    if (filter === "cities")  return t.tags.includes("culture");
    return true;
  });

  function toggleSave(id: string) {
    setSaved((prev: Set<string>) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  return (
    <div className="flex flex-col h-full">
      <header className="flex items-center justify-between px-4 py-4 bg-white border-b border-black/[0.09] shrink-0">
        <h1 className="text-[15px] font-medium text-[#1A2E1F]">Explore</h1>
        <span className="text-lg text-[#8DA898]">🔍</span>
      </header>

      {/* Filter pills */}
      <div className="flex gap-2 px-4 py-3 bg-white border-b border-black/[0.09] overflow-x-auto shrink-0">
        {(Object.entries(FILTER_LABELS) as [Filter, string][]).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`text-[11px] px-3 py-1.5 rounded-full whitespace-nowrap transition-colors ${
              filter === key
                ? "bg-[#1C3A2B] text-white"
                : "border border-black/10 text-[#4A6357] hover:bg-[#F7F4F0]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        <p className="text-[10px] text-[#8DA898] uppercase tracking-widest">Trending trips</p>
        {filtered.map((trip) => (
          <div
            key={trip.id}
            className="bg-white rounded-[12px] border border-black/[0.09] overflow-hidden"
          >
            {/* Hero */}
            <div
              className="h-24 relative flex items-end px-3 pb-3"
              style={{ background: trip.bg }}
            >
              <div className="absolute inset-0 bg-gradient-to-t from-black/65 to-transparent" />
              <div className="absolute right-2.5 top-2.5 text-3xl">{trip.emoji}</div>
              <div className="relative z-10">
                <p className="text-[13px] font-medium text-white font-voice leading-tight">
                  {trip.name}
                </p>
                <p className="text-[10px] text-white/60 mt-0.5">
                  by {trip.user} · {trip.saves} saves
                </p>
              </div>
            </div>

            {/* Body */}
            <div className="flex items-center justify-between px-3 py-2.5">
              <div className="flex gap-2">
                <span className="text-[9px] bg-[#FFF3CF] text-[#633806] px-2 py-0.5 rounded-full font-medium">
                  {trip.days} days
                </span>
                <span className="text-[9px] bg-[#E1F5EE] text-[#085041] px-2 py-0.5 rounded-full font-medium">
                  {trip.country}
                </span>
                <span className="text-[9px] bg-[#E6F1FB] text-[#0C447C] px-2 py-0.5 rounded-full font-medium">
                  {trip.photos} photos
                </span>
              </div>
              <button
                onClick={() => toggleSave(trip.id)}
                className={`text-base transition-all ${
                  saved.has(trip.id) ? "text-[#D4A843]" : "text-[#8DA898]"
                }`}
              >
                {saved.has(trip.id) ? "★" : "☆"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
