import { create } from "zustand";

type TripTab = "overview" | "photos" | "journal" | "budget";

interface UiState {
  selectedTripId: string | null;
  activeTripTab: TripTab;
  sidebarOpen: boolean;
  setSelectedTripId: (id: string | null) => void;
  setActiveTripTab: (tab: TripTab) => void;
  toggleSidebar: () => void;
}

export const useUiStore = create<UiState>((set: (fn: Partial<UiState> | ((s: UiState) => Partial<UiState>)) => void) => ({
  selectedTripId: null,
  activeTripTab: "overview",
  sidebarOpen: true,
  setSelectedTripId: (id: string | null) => set({ selectedTripId: id }),
  setActiveTripTab: (tab: TripTab) => set({ activeTripTab: tab }),
  toggleSidebar: () => set((state: UiState) => ({ sidebarOpen: !state.sidebarOpen })),
}));
