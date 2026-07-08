"use client";

import { useState } from "react";
import type { WishlistItem } from "@wandr/types";

type Priority = "HIGH" | "MEDIUM" | "LOW";

const PRIORITY_DOT: Record<Priority, string> = {
  HIGH: "#C2697A", MEDIUM: "#D4A843", LOW: "#8DA898",
};
const PRIORITY_LABEL: Record<Priority, string> = {
  HIGH: "Must do", MEDIUM: "Want to", LOW: "Someday",
};
const FLAG: Record<string, string> = {
  Japan: "🗾", "Machu Picchu": "🇵🇪", Iceland: "🇮🇸",
  Maldives: "🇲🇻", Annapurna: "🇳🇵", Patagonia: "🇦🇷", Morocco: "🇲🇦",
};

function getFlag(dest: string): string {
  for (const [k, v] of Object.entries(FLAG)) {
    if (dest.includes(k)) return v;
  }
  return "🌍";
}

const DEMO_ITEMS: WishlistItem[] = [
  { id: "1", userId: "u1", destination: "Japan — cherry blossom season", notes: "Tokyo, Kyoto, Osaka. Spring 2025.", priority: "HIGH"   },
  { id: "2", userId: "u1", destination: "Machu Picchu trek",             notes: "Peru · Inca Trail · 4 days",         priority: "HIGH"   },
  { id: "3", userId: "u1", destination: "Iceland — northern lights",     notes: "Ring Road · December",               priority: "MEDIUM" },
  { id: "4", userId: "u1", destination: "Maldives overwater villa",      notes: "Honeymoon dream destination",        priority: "MEDIUM" },
  { id: "5", userId: "u1", destination: "Annapurna Circuit",             notes: "Nepal · 21-day trek",                priority: "MEDIUM" },
  { id: "6", userId: "u1", destination: "Patagonia — Torres del Paine",  notes: "Argentina/Chile · W circuit",        priority: "LOW"    },
  { id: "7", userId: "u1", destination: "Morocco — Sahara camping",      notes: "Merzouga dunes · camel trek",        priority: "LOW"    },
];

export function WishlistView() {
  const [showAdd, setShowAdd] = useState(false);
  const [newDest, setNewDest] = useState("");
  const [newNotes, setNewNotes] = useState("");
  const [newPriority, setNewPriority] = useState<Priority>("MEDIUM");
  const [items, setItems] = useState<WishlistItem[]>(DEMO_ITEMS);

  const byPriority = (p: Priority) =>
    items.filter((i: WishlistItem) => i.priority === p);

  function handleAdd(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!newDest.trim()) return;
    const newItem: WishlistItem = {
      id: String(Date.now()),
      userId: "u1",
      destination: newDest,
      notes: newNotes,
      priority: newPriority,
    };
    setItems((prev: WishlistItem[]) => [...prev, newItem]);
    setNewDest(""); setNewNotes(""); setShowAdd(false);
  }

  return (
    <div className="flex flex-col h-full">
      <header className="flex items-center justify-between px-4 py-4 bg-white border-b border-black/[0.09] shrink-0">
        <div>
          <h1 className="text-[15px] font-medium text-[#1A2E1F]">Wishlist</h1>
          <p className="text-[11px] text-[#8DA898] mt-0.5">{items.length} dream destinations</p>
        </div>
        <button
          onClick={() => setShowAdd(!showAdd)}
          className="text-xs bg-[#1C3A2B] text-white px-3 py-1.5 rounded-lg font-medium hover:bg-[#2D5A3D] transition-colors"
        >
          + Add
        </button>
      </header>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        <div className="grid grid-cols-3 gap-2">
          {([
            { label: "destinations", value: items.length, color: "#1C3A2B" },
            { label: "bucket list",  value: byPriority("HIGH").length,   color: "#C2697A" },
            { label: "planned",      value: byPriority("MEDIUM").length,  color: "#D4A843" },
          ] as const).map(({ label, value, color }) => (
            <div key={label} className="bg-white rounded-xl border border-black/[0.09] p-3 text-center">
              <p className="text-xl font-medium font-voice" style={{ color }}>{value}</p>
              <p className="text-[9px] text-[#8DA898] mt-1">{label}</p>
            </div>
          ))}
        </div>

        {showAdd && (
          <form
            onSubmit={handleAdd}
            className="bg-white rounded-xl border border-black/[0.09] p-4 space-y-3"
          >
            <p className="text-xs font-medium text-[#1A2E1F]">Add destination</p>
            <input
              value={newDest}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewDest(e.target.value)}
              placeholder="Destination name"
              required
              className="w-full px-3 py-2 text-sm border border-black/10 rounded-lg outline-none focus:border-[#4A7C59]"
            />
            <input
              value={newNotes}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewNotes(e.target.value)}
              placeholder="Notes (optional)"
              className="w-full px-3 py-2 text-sm border border-black/10 rounded-lg outline-none focus:border-[#4A7C59]"
            />
            <div className="flex gap-2">
              {(["HIGH", "MEDIUM", "LOW"] as Priority[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setNewPriority(p)}
                  className={`flex-1 text-[10px] py-1.5 rounded-lg border transition-colors ${
                    newPriority === p
                      ? "bg-[#1C3A2B] text-white border-[#1C3A2B]"
                      : "border-black/10 text-[#4A6357]"
                  }`}
                >
                  {PRIORITY_LABEL[p]}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 bg-[#1C3A2B] text-white text-xs py-2 rounded-lg font-medium"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="flex-1 border border-black/10 text-xs py-2 rounded-lg text-[#4A6357]"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {(["HIGH", "MEDIUM", "LOW"] as Priority[]).map((p) => {
          const group = byPriority(p);
          if (group.length === 0) return null;
          return (
            <div key={p}>
              <p className="text-[10px] font-medium text-[#8DA898] uppercase tracking-widest mb-2">
                {PRIORITY_LABEL[p]}
              </p>
              <div className="bg-white rounded-xl border border-black/[0.09] divide-y divide-black/[0.06]">
                {group.map((item: WishlistItem) => (
                  <div key={item.id} className="flex items-center gap-3 px-4 py-3">
                    <span className="text-xl w-8 text-center">
                      {getFlag(item.destination)}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-[12px] font-medium text-[#1A2E1F] truncate">
                        {item.destination}
                      </p>
                      {item.notes && (
                        <p className="text-[10px] text-[#8DA898] mt-0.5 truncate">
                          {item.notes}
                        </p>
                      )}
                    </div>
                    <div
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ background: PRIORITY_DOT[item.priority as Priority] }}
                    />
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
