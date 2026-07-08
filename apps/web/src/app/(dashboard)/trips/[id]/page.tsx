import type { Metadata } from "next";
import { TripDetailView } from "@/components/trips/trip-detail-view";

export const metadata: Metadata = { title: "Trip detail" };

export default function TripDetailPage({ params }: { params: { id: string } }) {
  return <TripDetailView tripId={params.id} />;
}
