// Shared domain types — single source of truth for API <-> web contracts.
// Mirrors prisma/schema.prisma enums and shapes, kept dependency-free
// so both apps/api and apps/web can import without pulling in Prisma client.

export type PlaceType =
  | "MOUNTAIN"
  | "BEACH"
  | "CITY"
  | "FOREST"
  | "DESERT"
  | "LAKE"
  | "NATIONAL_PARK"
  | "ISLAND"
  | "OTHER";

export type TripStatus = "PLANNING" | "ONGOING" | "COMPLETED" | "CANCELLED";

export type Visibility = "PRIVATE" | "PARTNER" | "PUBLIC";

export type TripRole = "OWNER" | "PARTNER" | "EDITOR" | "VIEWER";

export type Mood = "AMAZED" | "HAPPY" | "CALM" | "SURPRISED" | "SAD";

export type Difficulty = "EASY" | "MODERATE" | "HARD" | "EXTREME";

export type ExpenseCategory =
  | "ACCOMMODATION"
  | "FOOD"
  | "TRANSPORT"
  | "GEAR"
  | "ACTIVITIES"
  | "PARK_FEES"
  | "MISC";

export type ActivityCategory =
  | "HIKE"
  | "FOOD"
  | "CULTURE"
  | "ADVENTURE"
  | "RELAXATION"
  | "WILDLIFE"
  | "PHOTOGRAPHY"
  | "OTHER";

export type Priority = "HIGH" | "MEDIUM" | "LOW";

export interface User {
  id: string;
  email: string;
  name: string;
  avatar: string | null;
  username: string | null;
  bio: string | null;
  country: string | null;
  createdAt: string;
}

export interface Couple {
  id: string;
  ownerId: string;
  partnerId: string | null;
  relationshipName: string | null;
  anniversary: string | null;
}

export interface Trip {
  id: string;
  coupleId: string;
  title: string;
  slug: string;
  description: string | null;
  coverPhoto: string | null;
  startDate: string | null;
  endDate: string | null;
  visibility: Visibility;
  countryCount: number;
  cityCount: number;
  distance: number | null;
  budget: number | null;
  rating: number | null;
  status: TripStatus;
  createdAt: string;
}

export interface Location {
  id: string;
  tripId: string;
  name: string;
  country: string;
  city: string | null;
  latitude: number;
  longitude: number;
  arrival: string | null;
  departure: string | null;
  notes: string | null;
  placeType: PlaceType;
}

export interface Photo {
  id: string;
  tripId: string;
  locationId: string | null;
  uploadedById: string;
  url: string;
  thumbnail: string | null;
  width: number | null;
  height: number | null;
  takenAt: string | null;
  latitude: number | null;
  longitude: number | null;
  favorite: boolean;
  caption: string | null;
  sortOrder: number;
}

export interface Journal {
  id: string;
  tripId: string;
  locationId: string | null;
  title: string | null;
  content: string;
  mood: Mood | null;
  weather: { temp: number; condition: string } | null;
  aiGenerated: boolean;
  createdAt: string;
}

export interface HikingTrail {
  id: string;
  tripId: string;
  locationId: string | null;
  name: string;
  distance: number;
  duration: number | null;
  elevationGain: number | null;
  highestPoint: number | null;
  difficulty: Difficulty;
  gpxFile: string | null;
}

export interface Expense {
  id: string;
  tripId: string;
  category: ExpenseCategory;
  amount: number;
  currency: string;
  description: string | null;
  paidById: string;
  receipt: string | null;
}

export interface WishlistItem {
  id: string;
  userId: string;
  destination: string;
  notes: string | null;
  priority: Priority;
}

// ── API envelope types ──────────────────────────────────────────

export interface PaginatedResponse<T> {
  data: T[];
  cursor: string | null;
  hasMore: boolean;
}

export interface ApiError {
  type: string;
  title: string;
  status: number;
  detail?: string;
}

export interface AuthTokens {
  accessToken: string;
  expiresIn: number;
}
