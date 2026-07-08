"use client";

import Link from "next/link";
import { useTrips } from "@/hooks/use-trips";
import type { Trip } from "@wandr/types";
import { tripDurationDays, formatCurrency } from "@wandr/utils";

const HERO_COLORS: Record<string, string> = {
  MOUNTAIN: "linear-gradient(135deg,#1b4332,#2d6a4f)",
  BEACH:    "linear-gradient(135deg,#0077b6,#023e8a)",
  CITY:     "linear-gradient(135deg,#4a4e69,#22223b)",
  FOREST:   "linear-gradient(135deg,#386641,#1a3a1a)",
  DEFAULT:  "linear-gradient(135deg,#1C3A2B,#2D5A3D)",
};

const STATUS_PILL: Record<string, { bg: string; text: string; label: string }> = {
  COMPLETED: { bg: "#E1F5EE", text: "#085041", label: "completed" },
  PLANNING:  { bg: "#FFF3CF", text: "#633806", label: "planning"  },
  ONGOING:   { bg: "#E6F1FB", text: "#0C447C", label: "ongoing"   },
};

interface TripCardProps { trip: Trip }

function TripCard({ trip }: TripCardProps) {
  const statusStyle = STATUS_PILL[trip.status] ?? STATUS_PILL["PLANNING"]!;

  return (
    <Link
      href={`/dashboard/trips/${trip.id}`}
      className="block bg-white rounded-[12px] border border-black/[0.09] overflow-hidden hover:shadow-md transition-shadow"
    >
      <div
        className="h-24 relative flex items-end p-3"
        style={{ background: HERO_COLORS["DEFAULT"] }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <div className="relative z-10 flex-1 min-w-0">
          <p className="text-[10px] text-white/60 uppercase tracking-widest">
            {trip.status === "PLANNING" ? "Upcoming" : "Visited"}
          </p>
          <p className="text-[14px] font-medium text-white font-voice truncate mt-0.5">
            {trip.title}
          </p>
        </div>
        <span
          className="relative z-10 text-[9px] font-medium px-2 py-0.5 rounded-full ml-2 shrink-0"
          style={{ background: statusStyle.bg, color: statusStyle.text }}
        >
          {statusStyle.label}
        </span>
      </div>
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-4 text-[10px] text-[#4A6357]">
          {trip.startDate && trip.endDate && (
            <span>{tripDurationDays(trip.startDate, trip.endDate)} days</span>
          )}
          {trip.countryCount > 0 && (
            <span>{trip.countryCount} countr{trip.countryCount === 1 ? "y" : "ies"}</span>
          )}
          {trip.budget != null && <span>{formatCurrency(trip.budget)} budget</span>}
        </div>
        <span className="text-[#8DA898] text-xs">→</span>
      </div>
    </Link>
  );
}

export function TripsListView() {
  const { data, isLoading, isError } = useTrips();
  const trips: Trip[] = data?.data ?? [];

  return (
    <div className="flex flex-col h-full">
      <header className="flex items-center justify-between px-4 py-4 bg-white border-b border-black/[0.09] shrink-0">
        <div>
          <h1 className="text-[15px] font-medium text-[#1A2E1F]">Trips</h1>
          <p className="text-[11px] text-[#8DA898] mt-0.5">{trips.length} adventures</p>
        </div>
        <Link
          href="/dashboard/trips/new"
          className="text-xs bg-[#1C3A2B] text-white px-3 py-1.5 rounded-lg font-medium hover:bg-[#2D5A3D] transition-colors"
        >
          + New trip
        </Link>
      </header>

      <div className="flex gap-2 px-4 py-3 bg-white border-b border-black/[0.09] overflow-x-auto shrink-0">
        {["All", "Completed", "Planning", "Ongoing"].map((f) => (
          <button
            key={f}
            className={`text-[11px] px-3 py-1.5 rounded-full whitespace-nowrap transition-colors ${
              f === "All" ? "bg-[#1C3A2B] text-white" : "border border-black/10 text-[#4A6357]"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {isLoading && (
          <div className="space-y-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-28 bg-[#F7F4F0] rounded-[12px] animate-pulse" />
            ))}
          </div>
        )}
        {isError && (
          <p className="text-sm text-[#C2697A] text-center py-8">Could not load trips.</p>
        )}
        {!isLoading && trips.length === 0 && (
          <div className="text-center py-16">
            <p className="text-4xl mb-3">🧳</p>
            <p className="text-sm font-medium text-[#1A2E1F]">No trips yet</p>
            <p className="text-xs text-[#8DA898] mt-1">Add your first adventure</p>
          </div>
        )}
        {trips.map((trip: Trip) => <div key={trip.id}><TripCard trip={trip} /></div>)}
      </div>
    </div>
  );
}
