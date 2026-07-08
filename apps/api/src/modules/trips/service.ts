import { prisma } from "../../lib/prisma";
import { slugify } from "@wandr/utils";
import type { CreateTripInput, UpdateTripInput } from "./schema";

export class TripError extends Error {
  statusCode: number;
  constructor(message: string, statusCode = 404) {
    super(message);
    this.statusCode = statusCode;
  }
}

/**
 * Resolves the couple_id for a user — every trip query is scoped to this,
 * not to the user directly (see "couples model" in the architecture).
 */
async function getCoupleIdForUser(userId: string): Promise<string> {
  const couple = await prisma.couple.findFirst({
    where: { OR: [{ ownerId: userId }, { partnerId: userId }] },
  });
  if (!couple) {
    throw new TripError("No couple profile found for this user.", 404);
  }
  return couple.id;
}

async function uniqueSlug(title: string): Promise<string> {
  const base = slugify(title);
  let slug = base;
  let attempt = 1;
  while (await prisma.trip.findUnique({ where: { slug } })) {
    slug = `${base}-${attempt++}`;
  }
  return slug;
}

export async function listTrips(
  userId: string,
  opts: { cursor?: string; limit: number; status?: string }
) {
  const coupleId = await getCoupleIdForUser(userId);

  const trips = await prisma.trip.findMany({
    where: { coupleId, ...(opts.status ? { status: opts.status as any } : {}) },
    orderBy: { startDate: "desc" },
    take: opts.limit + 1,
    ...(opts.cursor ? { cursor: { id: opts.cursor }, skip: 1 } : {}),
  });

  const hasMore = trips.length > opts.limit;
  const page = hasMore ? trips.slice(0, -1) : trips;

  return {
    data: page,
    cursor: hasMore ? page[page.length - 1]!.id : null,
    hasMore,
  };
}

export async function createTrip(userId: string, input: CreateTripInput) {
  const coupleId = await getCoupleIdForUser(userId);
  const slug = await uniqueSlug(input.title);

  return prisma.trip.create({
    data: {
      coupleId,
      title: input.title,
      slug,
      description: input.description,
      startDate: input.startDate ? new Date(input.startDate) : undefined,
      endDate: input.endDate ? new Date(input.endDate) : undefined,
      budget: input.budget,
      visibility: input.visibility,
      members: {
        create: { userId, role: "OWNER" },
      },
    },
  });
}

export async function getTripById(userId: string, tripId: string) {
  const coupleId = await getCoupleIdForUser(userId);

  const trip = await prisma.trip.findFirst({
    where: { id: tripId, coupleId },
    include: {
      locations: true,
      tripActivities: { include: { activity: true } },
      hikingTrails: true,
      expenses: true,
      restaurants: true,
    },
  });

  if (!trip) {
    throw new TripError("Trip not found.");
  }
  return trip;
}

export async function updateTrip(userId: string, tripId: string, input: UpdateTripInput) {
  const coupleId = await getCoupleIdForUser(userId);

  const trip = await prisma.trip.findFirst({ where: { id: tripId, coupleId } });
  if (!trip) {
    throw new TripError("Trip not found.");
  }

  return prisma.trip.update({
    where: { id: tripId },
    data: {
      ...input,
      startDate: input.startDate ? new Date(input.startDate) : undefined,
      endDate: input.endDate ? new Date(input.endDate) : undefined,
    },
  });
}

export async function deleteTrip(userId: string, tripId: string) {
  const coupleId = await getCoupleIdForUser(userId);

  const trip = await prisma.trip.findFirst({ where: { id: tripId, coupleId } });
  if (!trip) {
    throw new TripError("Trip not found.");
  }

  // Soft delete via status, per "Soft delete place + cascade" in the API doc.
  await prisma.trip.update({ where: { id: tripId }, data: { status: "CANCELLED" } });
}
