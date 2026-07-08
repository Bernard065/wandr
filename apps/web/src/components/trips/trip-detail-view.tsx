"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTrip } from "@/hooks/use-trips";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { tripDurationDays, formatCurrency } from "@wandr/utils";
import type { Journal, Photo } from "@wandr/types";
import { clsx } from "clsx";

type Tab = "overview" | "photos" | "journal" | "budget";

const TAB_LABELS: { key: Tab; label: string }[] = [
  { key: "overview", label: "Overview"  },
  { key: "photos",   label: "Photos"    },
  { key: "journal",  label: "Journal"   },
  { key: "budget",   label: "Budget"    },
];

const EXPENSE_COLORS: Record<string, string> = {
  ACCOMMODATION: "#1C3A2B",
  FOOD:          "#4A7C59",
  TRANSPORT:     "#D4A843",
  GEAR:          "#8DB89A",
  ACTIVITIES:    "#C2697A",
  PARK_FEES:     "#1E3A5F",
  MISC:          "#8DA898",
};

export function TripDetailView({ tripId }: { tripId: string }) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("overview");

  const { data: trip, isLoading } = useTrip(tripId);

  const { data: photosRes } = useQuery({
    queryKey: ["photos", tripId],
    queryFn: () => api.get<{ data: Photo[] }>(`/photos?tripId=${tripId}`),
    enabled: tab === "photos",
  });

  const { data: journalsRes } = useQuery({
    queryKey: ["journals", tripId],
    queryFn: () => api.get<{ data: Journal[] }>(`/journals?tripId=${tripId}`),
    enabled: tab === "journal",
  });

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-[#8DA898] text-sm">Loading…</div>
      </div>
    );
  }

  if (!trip) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <p className="text-sm text-[#C2697A]">Trip not found.</p>
      </div>
    );
  }

  const photos = (photosRes as { data: Photo[] } | undefined)?.data ?? [];
  const journals = (journalsRes as { data: Journal[] } | undefined)?.data ?? [];
  const duration =
    trip.startDate && trip.endDate
      ? tripDurationDays(trip.startDate, trip.endDate)
      : null;

  return (
    <div className="flex flex-col h-full">
      {/* Hero */}
      <div
        className="shrink-0 h-36 relative flex items-end px-4 py-4"
        style={{ background: "linear-gradient(135deg,#1b4332,#2d6a4f)" }}
      >
        <button
          onClick={() => router.back()}
          className="absolute top-4 left-4 text-white/70 hover:text-white text-sm"
        >
          ← Back
        </button>
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <div className="relative z-10 flex-1 min-w-0">
          <p className="text-[10px] text-white/55 uppercase tracking-widest">
            {trip.status}
          </p>
          <h1 className="text-xl font-medium text-white font-voice mt-0.5 truncate">
            {trip.title}
          </h1>
          <div className="flex items-center gap-2 mt-2">
            {duration && (
              <span className="text-[10px] bg-white/20 text-white px-2 py-0.5 rounded-full">
                {duration} days
              </span>
            )}
            {trip.countryCount > 0 && (
              <span className="text-[10px] bg-white/20 text-white px-2 py-0.5 rounded-full">
                {trip.countryCount} countr{trip.countryCount === 1 ? "y" : "ies"}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex shrink-0 bg-white border-b border-black/[0.09]">
        {TAB_LABELS.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={clsx(
              "flex-1 py-2.5 text-xs font-medium transition-colors border-b-2",
              tab === key
                ? "text-[#1C3A2B] border-[#1C3A2B]"
                : "text-[#8DA898] border-transparent hover:text-[#4A7C59]"
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 py-4">

        {/* ── OVERVIEW ── */}
        {tab === "overview" && (
          <div className="space-y-4">
            {/* Quick stats */}
            <div className="grid grid-cols-4 gap-2">
              {[
                { label: "distance", value: trip.distance ? `${trip.distance} km` : "—" },
                { label: "countries", value: trip.countryCount || "—" },
                { label: "cities", value: trip.cityCount || "—" },
                { label: "rating", value: trip.rating ? `${trip.rating}/5` : "—" },
              ].map(({ label, value }) => (
                <div key={label} className="bg-white rounded-xl border border-black/[0.09] p-2.5 text-center">
                  <p className="text-sm font-medium text-[#1A2E1F]">{value}</p>
                  <p className="text-[9px] text-[#8DA898] mt-0.5">{label}</p>
                </div>
              ))}
            </div>

            {trip.description && (
              <div className="bg-white rounded-xl border border-black/[0.09] p-4">
                <p className="text-xs text-[#3D5C48] leading-relaxed">{trip.description}</p>
              </div>
            )}

            {/* AI generate journal CTA */}
            <div
              className="rounded-xl p-4 flex items-center gap-3"
              style={{ background: "linear-gradient(135deg,#1C3A2B,#2D5A3D)" }}
            >
              <span className="text-2xl">✨</span>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-white">Generate AI journal</p>
                <p className="text-[10px] text-white/55 mt-0.5">
                  Let AI draft a journal entry from your photos and location
                </p>
              </div>
              <button className="shrink-0 bg-[#D4A843] text-[#1C3A2B] text-[10px] font-semibold px-3 py-1.5 rounded-lg">
                Draft
              </button>
            </div>
          </div>
        )}

        {/* ── PHOTOS ── */}
        {tab === "photos" && (
          <div>
            <div className="grid grid-cols-3 gap-1">
              {photos.length === 0 ? (
                <div className="col-span-3 text-center py-12">
                  <p className="text-3xl mb-2">📷</p>
                  <p className="text-xs text-[#8DA898]">No photos yet — upload some!</p>
                </div>
              ) : (
                photos.map((photo) => (
                  <div
                    key={photo.id}
                    className="aspect-square rounded-lg bg-[#F7F4F0] overflow-hidden relative"
                  >
                    {photo.thumbnail ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={photo.thumbnail}
                        alt={photo.caption ?? "Travel photo"}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-2xl">📷</div>
                    )}
                    {photo.favorite && (
                      <span className="absolute bottom-1 left-1 text-[9px] bg-black/50 text-white px-1.5 py-0.5 rounded">
                        ❤
                      </span>
                    )}
                  </div>
                ))
              )}
            </div>
            <button className="w-full mt-3 border border-dashed border-[#8DA898] rounded-xl py-3 text-[11px] text-[#8DA898] hover:text-[#4A7C59] hover:border-[#4A7C59] transition-colors">
              + Upload photos
            </button>
          </div>
        )}

        {/* ── JOURNAL ── */}
        {tab === "journal" && (
          <div className="space-y-3">
            {journals.length === 0 && (
              <div className="text-center py-10">
                <p className="text-3xl mb-2">📓</p>
                <p className="text-xs text-[#8DA898]">No journal entries yet</p>
              </div>
            )}
            {journals.map((entry) => (
              <div
                key={entry.id}
                className={`bg-white rounded-xl border border-black/[0.09] p-4 ${
                  entry.aiGenerated ? "border-l-4 border-l-[#D4A843]" : ""
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <p className="text-[10px] text-[#8DA898] font-mono">
                    {new Date(entry.createdAt).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                  <div className="flex items-center gap-1.5">
                    {entry.aiGenerated && (
                      <span className="text-[9px] bg-[#FFF3CF] text-[#633806] px-2 py-0.5 rounded-full font-medium">
                        AI draft
                      </span>
                    )}
                    {entry.mood && (
                      <span className="text-base">
                        {{ AMAZED: "🤩", HAPPY: "😄", CALM: "😌", SURPRISED: "😮", SAD: "😢" }[entry.mood]}
                      </span>
                    )}
                  </div>
                </div>
                {entry.title && (
                  <p className="text-sm font-medium text-[#1A2E1F] mb-1">{entry.title}</p>
                )}
                <p className="text-xs text-[#4A6357] leading-relaxed">{entry.content}</p>
              </div>
            ))}
            <button className="w-full border border-dashed border-[#8DA898] rounded-xl py-3 text-[11px] text-[#8DA898] hover:text-[#4A7C59] hover:border-[#4A7C59] transition-colors">
              + Write new entry
            </button>
          </div>
        )}

        {/* ── BUDGET ── */}
        {tab === "budget" && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: "budget",  value: trip.budget  != null ? formatCurrency(trip.budget)  : "—", color: "#1C3A2B" },
                { label: "spent",   value: "—",   color: "#4A7C59" },
                { label: "saved",   value: "—",   color: "#D4A843" },
              ].map(({ label, value, color }) => (
                <div key={label} className="bg-white rounded-xl border border-black/[0.09] p-3 text-center">
                  <p className="text-base font-medium" style={{ color }}>{value}</p>
                  <p className="text-[9px] text-[#8DA898] mt-0.5">{label}</p>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-xl border border-black/[0.09] p-4">
              <p className="text-[10px] font-medium text-[#8DA898] uppercase tracking-widest mb-3">
                Expenses by category
              </p>
              {Object.entries(EXPENSE_COLORS).map(([cat, color]) => (
                <div
                  key={cat}
                  className="flex items-center justify-between py-2 border-b border-black/[0.06] last:border-0"
                >
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ background: color }} />
                    <span className="text-xs text-[#3D5C48] capitalize">
                      {cat.toLowerCase().replace("_", " ")}
                    </span>
                  </div>
                  <span className="text-xs font-medium text-[#1A2E1F]">—</span>
                </div>
              ))}
            </div>

            <button className="w-full border border-dashed border-[#8DA898] rounded-xl py-3 text-[11px] text-[#8DA898] hover:text-[#4A7C59] hover:border-[#4A7C59] transition-colors">
              + Add expense
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
