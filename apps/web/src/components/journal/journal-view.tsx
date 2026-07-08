"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { api } from "@/lib/api";

type Mood = "😍" | "😄" | "😌" | "🤩" | "😮";
const MOODS: Mood[] = ["😍", "😄", "😌", "🤩", "😮"];

interface DemoEntry {
  date: string;
  mood: string;
  ai: boolean;
  text: string;
  tags: string[];
  weather: string;
}

const DEMO_ENTRIES: DemoEntry[] = [
  {
    date: "Mar 14, 2024 · 06:43",
    mood: "🤩",
    ai: true,
    text: "The summit was unlike anything I've ever experienced. We stood at Point Lenana at 4,985m watching the sun burn through a sea of clouds — golden light on the Lewis glacier turning it amber. Amara grabbed my hand and we didn't need to say a word.",
    tags: ["⛰️ summit"],
    weather: "−4°C clear",
  },
  {
    date: "Mar 12, 2024 · 20:11",
    mood: "😌",
    ai: false,
    text: "Shipton Camp tonight. The altitude is biting — headaches, slower breathing. But the stars at 4200m are something else entirely. The Milky Way is not a suggestion up here. It is a wall of light.",
    tags: ["🌙 night"],
    weather: "−8°C clear",
  },
  {
    date: "Jan 5, 2024 · 09:15",
    mood: "😍",
    ai: false,
    text: "Stone Town is a maze of beautiful alleyways and Arabic architecture. Every corner has a carved wooden door, every alley a spice stall.",
    tags: ["🏛️ culture"],
    weather: "28°C sunny",
  },
];

export function JournalView() {
  const [selectedMood, setSelectedMood] = useState<Mood>("🤩");
  const [newEntry, setNewEntry] = useState("");
  const [entries, setEntries] = useState<DemoEntry[]>(DEMO_ENTRIES);

  const aiMutation = useMutation({
    mutationFn: () =>
      api.post<{ jobId: string; status: string }>("/ai/generate-journal", {
        tripId: "placeholder",
      }),
    onSuccess: () => {
      alert("AI journal draft queued! It will appear shortly.");
    },
  });

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!newEntry.trim()) return;
    const entry: DemoEntry = {
      date:
        new Date().toLocaleDateString("en-GB", {
          day: "numeric",
          month: "short",
          year: "numeric",
        }) + " · just now",
      mood: selectedMood,
      ai: false,
      text: newEntry.trim(),
      tags: [],
      weather: "",
    };
    setEntries((prev: DemoEntry[]) => [entry, ...prev]);
    setNewEntry("");
  }

  const MOOD_LABEL: Record<string, string> = {
    AMAZED: "🤩",
    HAPPY: "😄",
    CALM: "😌",
    SURPRISED: "😮",
    SAD: "😢",
  };

  return (
    <div className="flex flex-col h-full">
      <header className="flex items-center justify-between px-4 py-4 bg-white border-b border-black/[0.09] shrink-0">
        <h1 className="text-[15px] font-medium text-[#1A2E1F]">Journal</h1>
        <div className="flex items-center gap-3">
          <button
            onClick={() => aiMutation.mutate()}
            className="text-[11px] bg-[#D4A843] text-[#1C3A2B] px-3 py-1.5 rounded-lg font-medium hover:opacity-90 transition-opacity"
          >
            ✨ AI draft
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {/* AI ready banner */}
        <div
          className="rounded-xl p-3 flex items-center gap-3"
          style={{ background: "linear-gradient(135deg,#1C3A2B,#2D5A3D)" }}
        >
          <span className="text-xl">✨</span>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-white">AI journal ready</p>
            <p className="text-[10px] text-white/55 mt-0.5">
              Draft generated from your Mount Kenya photos and location
            </p>
          </div>
          <button className="shrink-0 bg-[#D4A843] text-[#1C3A2B] text-[10px] font-semibold px-2.5 py-1.5 rounded-lg">
            Review
          </button>
        </div>

        {/* Mood selector */}
        <div>
          <p className="text-[10px] font-medium text-[#8DA898] uppercase tracking-widest mb-2">
            How are you feeling?
          </p>
          <div className="flex gap-3">
            {MOODS.map((m: Mood) => (
              <button
                key={m}
                onClick={() => setSelectedMood(m)}
                className={`text-2xl transition-all ${
                  selectedMood === m ? "opacity-100 scale-110" : "opacity-35"
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {/* New entry box */}
        <form
          onSubmit={(e: React.FormEvent<HTMLFormElement>) => handleSave(e)}
          className="bg-[#F7F4F0] rounded-xl border border-dashed border-[#8DA898] p-3"
        >
          <textarea
            value={newEntry}
            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
              setNewEntry(e.target.value)
            }
            placeholder="What made today unforgettable?"
            rows={3}
            className="w-full bg-transparent text-sm text-[#1A2E1F] resize-none outline-none placeholder:text-[#8DA898] leading-relaxed"
          />
          <div className="flex items-center justify-between mt-2">
            <span className="text-base">{selectedMood}</span>
            <button
              type="submit"
              disabled={!newEntry.trim()}
              className="text-[11px] bg-[#1C3A2B] text-white px-3 py-1.5 rounded-lg font-medium disabled:opacity-40"
            >
              Save note
            </button>
          </div>
        </form>

        {/* Entry list */}
        {entries.map((entry: DemoEntry, i: number) => (
          <div
            key={i}
            className={`bg-white rounded-xl border border-black/[0.09] p-4 ${
              entry.ai ? "border-l-4 border-l-[#D4A843] rounded-l-none" : ""
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[9px] text-[#8DA898] font-mono">{entry.date}</span>
              <div className="flex items-center gap-1.5">
                {entry.ai && (
                  <span className="text-[8px] bg-[#FFF3CF] text-[#633806] px-2 py-0.5 rounded-full font-medium">
                    AI draft
                  </span>
                )}
                <span className="text-sm">{entry.mood}</span>
              </div>
            </div>
            <p className="text-xs text-[#4A6357] leading-relaxed">{entry.text}</p>
            {(entry.tags.length > 0 || entry.weather) && (
              <div className="flex items-center gap-2 mt-3">
                {entry.tags.map((t: string) => (
                  <span
                    key={t}
                    className="text-[9px] bg-[#E1F5EE] text-[#085041] px-2 py-0.5 rounded-full font-medium"
                  >
                    {t}
                  </span>
                ))}
                {entry.weather && (
                  <span className="text-[9px] bg-[#E6F1FB] text-[#0C447C] px-2 py-0.5 rounded-full">
                    🌤 {entry.weather}
                  </span>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
