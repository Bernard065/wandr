import Link from "next/link";
import { Camera, BookOpen, Route, Calendar } from "lucide-react";
import type { Trip } from "@wandr/types";
import { cn } from "@/lib/utils";

const STATUS_PILL: Record<string, string> = {
  COMPLETED: "bg-[#E1F5EE] text-[#085041]",
  ONGOING:   "bg-[#FFF3CF] text-[#633806]",
  PLANNING:  "bg-[#E6F1FB] text-[#0C447C]",
  CANCELLED: "bg-[#FAECE7] text-[#712B13]",
};

const GRADIENT: Record<string, string> = {
  MOUNTAIN:     "from-[#1b4332] to-[#2d6a4f]",
  BEACH:        "from-[#0077b6] to-[#023e8a]",
  CITY:         "from-[#3a2a5a] to-[#4a3a6a]",
  FOREST:       "from-[#1a4020] to-[#2d6a30]",
  NATIONAL_PARK:"from-[#2a4020] to-[#4a6030]",
  DEFAULT:      "from-[#1C3A2B] to-[#2D5A3D]",
};

interface TripCardProps {
  trip: Trip & { _locationCount?: number };
}

export function TripCard({ trip }: TripCardProps) {
  const gradient = GRADIENT.DEFAULT;

  return (
    <Link href={`/places/${trip.id}`} className="block group">
      <article className="bg-white rounded-[12px] border border-black/[0.08] overflow-hidden hover:shadow-md transition-shadow">
        {/* Hero */}
        <div className={cn("h-[96px] relative bg-gradient-to-br", gradient)}>
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-3">
            <h3 className="text-[14px] font-medium text-white font-voice leading-tight">
              {trip.title}
            </h3>
            <p className="text-[10px] text-white/70 mt-0.5">
              {trip.startDate
                ? new Date(trip.startDate).toLocaleDateString("en-US", { month: "short", year: "numeric" })
                : "Date TBC"}
              {trip.countryCount > 0 && ` · ${trip.countryCount} countr${trip.countryCount > 1 ? "ies" : "y"}`}
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-3 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-3 text-[10px] text-[#6B8C75]">
            <span className="flex items-center gap-1">
              <Camera className="w-3 h-3" />
              {trip.cityCount ?? 0} spots
            </span>
            {trip.distance && (
              <span className="flex items-center gap-1">
                <Route className="w-3 h-3" />
                {trip.distance} km
              </span>
            )}
            {trip.rating && (
              <span className="flex items-center gap-1 text-[#D4A843]">
                {"★".repeat(trip.rating)}
              </span>
            )}
          </div>
          <span className={cn("text-[9px] font-medium px-2 py-0.5 rounded-full", STATUS_PILL[trip.status] ?? STATUS_PILL.PLANNING)}>
            {trip.status.toLowerCase()}
          </span>
        </div>
      </article>
    </Link>
  );
}
