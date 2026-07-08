import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

interface StatisticsSummary {
  countriesVisited: number;
  citiesVisited: number;
  tripsCompleted: number;
  totalHikingDistanceKm: number;
  highestAltitudeM: number;
  totalDistanceKm: number;
  photosCount: number;
  totalSpend: number;
  daysTravelled: number;
}

export function useStatistics() {
  return useQuery({
    queryKey: ["statistics"],
    queryFn: () => api.get<{ data: StatisticsSummary | null }>("/statistics"),
  });
}
