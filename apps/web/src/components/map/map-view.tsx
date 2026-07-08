"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

interface PinData {
  id: string;
  name: string;
  country: string;
  latitude: number;
  longitude: number;
  placeType: string;
  tripId: string;
}

const FLAG_MAP: Record<string, string> = {
  Kenya: "🇰🇪", Tanzania: "🇹🇿", Uganda: "🇺🇬",
  Rwanda: "🇷🇼", France: "🇫🇷", UK: "🇬🇧",
  Japan: "🗾", USA: "🇺🇸",
};

const DEMO_PINS = [
  { id: "1", name: "Nairobi",  country: "Kenya",    x: "54%", y: "58%", active: true  },
  { id: "2", name: "Zanzibar", country: "Tanzania", x: "57%", y: "63%", active: false },
  { id: "3", name: "Mombasa",  country: "Kenya",    x: "56%", y: "68%", active: false },
  { id: "4", name: "Paris",    country: "France",   x: "46%", y: "35%", active: false },
  { id: "5", name: "London",   country: "UK",       x: "44%", y: "31%", active: false },
  { id: "6", name: "Dubai",    country: "UAE",      x: "61%", y: "43%", active: false },
  { id: "7", name: "Tokyo",    country: "Japan",    x: "79%", y: "38%", active: false },
];

const DEMO_RECENT = [
  { emoji: "⛰️", name: "Mount Kenya",  country: "Kenya",    date: "Mar 2024", photos: 48  },
  { emoji: "🏖️", name: "Zanzibar",     country: "Tanzania", date: "Jan 2024", photos: 76  },
  { emoji: "🦁", name: "Maasai Mara",  country: "Kenya",    date: "Aug 2023", photos: 124 },
];

export function MapView() {
  const [selectedPin, setSelectedPin] = useState<typeof DEMO_PINS[number] | null>(null);

  const { data: pinsRes } = useQuery({
    queryKey: ["map", "pins"],
    queryFn: () => api.get<{ data: PinData[] }>("/map/pins"),
  });

  const { data: countriesRes } = useQuery({
    queryKey: ["map", "countries"],
    queryFn: () => api.get<{ data: string[] }>("/map/countries"),
  });

  const countries: string[] = countriesRes?.data ?? [];

  return (
    <div className="flex flex-col h-full bg-[#1C3A2B] text-white">
      <header className="flex items-center justify-between px-5 py-4 border-b border-white/10 shrink-0">
        <div>
          <h1 className="text-[15px] font-medium">Our world map</h1>
          <p className="text-[11px] text-white/45 mt-0.5">
            {countries.length || 14} countries · {DEMO_PINS.length} pins
          </p>
        </div>
        <div className="flex items-center gap-3 text-white/60">
          <span className="text-lg cursor-pointer hover:text-white transition-colors">⚙</span>
          <span className="text-lg cursor-pointer hover:text-white transition-colors">🔍</span>
        </div>
      </header>

      {/* Map */}
      <div className="flex-1 relative overflow-hidden" style={{ minHeight: 280 }}>
        <div className="absolute inset-0 bg-gradient-to-br from-[#1a2e3a] to-[#0d1f2b]" />
        <svg
          className="absolute inset-0 w-full h-full"
          viewBox="0 0 800 500"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <ellipse cx="430" cy="290" rx="80"  ry="115" fill="#2a4a3a" opacity=".8" />
          <ellipse cx="400" cy="180" rx="60"  ry="48"  fill="#2a4a3a" opacity=".8" />
          <ellipse cx="540" cy="200" rx="120" ry="75"  fill="#2a4a3a" opacity=".8" />
          <ellipse cx="195" cy="235" rx="72"  ry="98"  fill="#2a4a3a" opacity=".8" />
          <ellipse cx="650" cy="355" rx="50"  ry="34"  fill="#2a4a3a" opacity=".8" />
        </svg>

        <div className="absolute inset-0">
          {DEMO_PINS.map((pin) => (
            <button
              key={pin.id}
              onClick={() =>
                setSelectedPin((cur: typeof DEMO_PINS[number] | null) =>
                  cur?.id === pin.id ? null : pin
                )
              }
              style={{ left: pin.x, top: pin.y }}
              className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer"
            >
              <div
                className={`w-4 h-4 rounded-full border-2 border-white transition-all shadow-md ${
                  pin.active
                    ? "bg-[#D4A843] scale-125"
                    : "bg-[#4A7C59] hover:scale-110"
                }`}
              />
            </button>
          ))}
        </div>

        {selectedPin && (
          <div className="absolute right-4 top-4 bg-white rounded-xl border border-black/10 p-3 min-w-[160px] shadow-lg">
            <button
              onClick={() => setSelectedPin(null)}
              className="absolute right-2 top-2 text-[#8DA898] hover:text-[#1A2E1F] text-xs"
            >
              ✕
            </button>
            <p className="text-[10px] text-[#8DA898]">{selectedPin.country}</p>
            <p className="text-[13px] font-medium text-[#1A2E1F] font-voice mt-0.5">
              {selectedPin.name}
            </p>
            <div className="flex gap-2 mt-2">
              <span className="text-[9px] bg-[#E1F5EE] text-[#085041] px-2 py-0.5 rounded-full font-medium">
                View trip
              </span>
            </div>
          </div>
        )}

        <div className="absolute left-3 bottom-3 flex flex-col gap-1">
          {["+", "−"].map((sym) => (
            <button
              key={sym}
              className="w-8 h-8 bg-white/15 rounded-lg text-white font-medium text-sm hover:bg-white/25 transition-colors flex items-center justify-center"
            >
              {sym}
            </button>
          ))}
        </div>
      </div>

      {/* Countries strip */}
      <div className="shrink-0 px-4 py-3 bg-[#2D5A3D] border-t border-white/8">
        <p className="text-[9px] text-white/40 uppercase tracking-widest mb-2">Countries visited</p>
        <div className="flex gap-2 flex-wrap">
          {(countries.length > 0
            ? countries
            : ["Kenya", "Tanzania", "France", "UK"]
          ).map((c: string) => (
            <span
              key={c}
              className="text-[10px] px-2.5 py-1 rounded-full bg-white/10 text-white/80"
            >
              {FLAG_MAP[c] ?? "🌍"} {c}
            </span>
          ))}
        </div>
      </div>

      {/* Recent pins */}
      <div className="shrink-0 max-h-48 overflow-y-auto px-4 py-3 border-t border-white/8">
        <p className="text-[9px] text-white/40 uppercase tracking-widest mb-2">Recent pins</p>
        {DEMO_RECENT.map((pin) => (
          <div
            key={pin.name}
            className="flex items-center gap-3 py-2 border-b border-white/8 last:border-0"
          >
            <span className="text-xl">{pin.emoji}</span>
            <div className="flex-1 min-w-0">
              <p className="text-[11px] font-medium text-white truncate">{pin.name}</p>
              <p className="text-[9px] text-white/40 mt-0.5">
                {pin.country} · {pin.date}
              </p>
            </div>
            <span className="text-[9px] bg-[#E1F5EE] text-[#085041] px-2 py-0.5 rounded-full font-medium shrink-0">
              {pin.photos} photos
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
