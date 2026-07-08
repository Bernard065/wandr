"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Photo } from "@wandr/types";

type Filter = "all" | "favourites" | "videos";

// Demo data matching seed — real impl fetches from /photos
const DEMO_SECTIONS = [
  {
    trip: "Mount Kenya · Mar 2024",
    photos: [
      { id: "1", bg: "#1b4332", emoji: "⛰️", fav: true, lg: true },
      { id: "2", bg: "#1a3a2a", emoji: "🌄",  fav: false },
      { id: "3", bg: "#2d4a1e", emoji: "🌿",  fav: false },
      { id: "4", bg: "#1a2a3a", emoji: "✨",  fav: false },
      { id: "5", bg: "#3a2a1a", emoji: "🏕️", fav: false },
      { id: "6", bg: "#1a2a1a", emoji: "🦅",  fav: false },
    ],
  },
  {
    trip: "Zanzibar · Jan 2024",
    photos: [
      { id: "7",  bg: "#0077b6", emoji: "🌊",  fav: false, lg: true },
      { id: "8",  bg: "#005f99", emoji: "🐠",  fav: false },
      { id: "9",  bg: "#023e8a", emoji: "🌅",  fav: true  },
      { id: "10", bg: "#6a3a1a", emoji: "🏛️", fav: false },
      { id: "11", bg: "#2a6a2a", emoji: "🌴",  fav: false },
      { id: "12", bg: "#5a2a2a", emoji: "🦀",  fav: false },
    ],
  },
  {
    trip: "Maasai Mara · Aug 2023",
    photos: [
      { id: "13", bg: "#3a1e5a", emoji: "🦁",  fav: true, lg: true },
      { id: "14", bg: "#2a3a0a", emoji: "🌾",  fav: false },
      { id: "15", bg: "#4a2a0a", emoji: "🦒",  fav: false },
      { id: "16", bg: "#0a2a1a", emoji: "🐘",  fav: false },
    ],
  },
];

export function GalleryView() {
  const [filter, setFilter] = useState<Filter>("all");

  return (
    <div className="flex flex-col h-full">
      {/* Topbar */}
      <header className="flex items-center justify-between px-4 py-4 bg-white border-b border-black/[0.09] shrink-0">
        <h1 className="text-[15px] font-medium text-[#1A2E1F]">Gallery</h1>
        <div className="flex items-center gap-3 text-[#8DA898]">
          <span className="text-lg cursor-pointer hover:text-[#1A2E1F] transition-colors">🔍</span>
          <span className="text-lg cursor-pointer hover:text-[#1A2E1F] transition-colors">⬆</span>
        </div>
      </header>

      {/* Filter pills */}
      <div className="flex gap-2 px-4 py-3 bg-white border-b border-black/[0.09] overflow-x-auto shrink-0">
        {(["all", "favourites", "videos"] as Filter[]).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`text-[11px] px-3 py-1.5 rounded-full capitalize whitespace-nowrap transition-colors ${
              filter === f
                ? "bg-[#1C3A2B] text-white"
                : "border border-black/10 text-[#4A6357] hover:bg-[#F7F4F0]"
            }`}
          >
            {f === "all" ? "All photos" : f === "favourites" ? "❤ Favourites" : "🎥 Videos"}
          </button>
        ))}
      </div>

      {/* Photo grid */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
        {DEMO_SECTIONS.map(({ trip, photos }) => (
          <div key={trip}>
            <p className="text-[10px] font-medium text-[#8DA898] uppercase tracking-widest mb-2">
              {trip}
            </p>
            <div className="grid grid-cols-3 gap-[3px]">
              {photos
                .filter(
                  (p) =>
                    filter === "all" ||
                    (filter === "favourites" && p.fav)
                )
                .map((photo, i) => (
                  <div
                    key={photo.id}
                    className={`relative flex items-center justify-center rounded-[6px] overflow-hidden cursor-pointer ${
                      photo.lg && i === 0
                        ? "col-span-2 row-span-2"
                        : ""
                    }`}
                    style={{
                      background: photo.bg,
                      height: photo.lg && i === 0 ? "122px" : "58px",
                    }}
                  >
                    <span className={photo.lg && i === 0 ? "text-4xl" : "text-2xl"}>
                      {photo.emoji}
                    </span>
                    {photo.fav && (
                      <span className="absolute bottom-1 left-1 text-[8px] bg-black/50 text-white px-1 py-0.5 rounded">
                        ❤
                      </span>
                    )}
                  </div>
                ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
