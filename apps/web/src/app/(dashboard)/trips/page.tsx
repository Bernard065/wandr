import type { Metadata } from "next";
import { TripsListView } from "@/components/trips/trips-list-view";

export const metadata: Metadata = { title: "Trips" };

export default function TripsPage() {
  return <TripsListView />;
}
