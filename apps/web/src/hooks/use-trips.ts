import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Trip, PaginatedResponse } from "@wandr/types";

export function useTrips(status?: string) {
  return useQuery({
    queryKey: ["trips", status],
    queryFn: () =>
      api.get<PaginatedResponse<Trip>>(`/trips${status ? `?status=${status}` : ""}`),
  });
}

export function useTrip(tripId: string) {
  return useQuery({
    queryKey: ["trips", tripId],
    queryFn: () => api.get<Trip>(`/trips/${tripId}`),
    enabled: Boolean(tripId),
  });
}

export function useCreateTrip() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: Partial<Trip>) => api.post<Trip>("/trips", input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["trips"] });
    },
  });
}

export function useUpdateTrip(tripId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: Partial<Trip>) => api.patch<Trip>(`/trips/${tripId}`, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["trips", tripId] });
      queryClient.invalidateQueries({ queryKey: ["trips"] });
    },
  });
}
