import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function findOrCreateUser(data: {
  email: string;
  name: string;
  passwordHash: string;
  authProvider: string;
  isVerified: boolean;
  country: string;
}) {
  const existing = await prisma.user.findUnique({
    where: { email: data.email },
  });

  if (existing) {
    console.log(`User already exists: ${data.email}`);
    return existing;
  }

  return prisma.user.create({ data });
}

async function main() {
  console.log("Seeding database...");

  const passwordHash = await bcrypt.hash("password123", 12);

  const bernard = await findOrCreateUser({
    email: "bernard@wandr.app",
    name: "Bernard M.",
    passwordHash,
    authProvider: "LOCAL",
    isVerified: true,
    country: "Kenya",
  });

  const amara = await findOrCreateUser({
    email: "amara@wandr.app",
    name: "Amara L.",
    passwordHash,
    authProvider: "LOCAL",
    isVerified: true,
    country: "Kenya",
  });

  const couple = await prisma.couple.upsert({
    where: { ownerId: bernard.id },
    update: {
      partnerId: amara.id,
      relationshipName: "Bernard and Amara",
      anniversary: new Date("2021-06-15"),
    },
    create: {
      ownerId: bernard.id,
      partnerId: amara.id,
      relationshipName: "Bernard and Amara",
      anniversary: new Date("2021-06-15"),
    },
  });

  const trip = await prisma.trip.upsert({
    where: { slug: "mount-kenya-expedition" },
    update: {
      title: "Mount Kenya Expedition",
      description: "A 7-day summit attempt via the Naro Moru route.",
      startDate: new Date("2024-03-10"),
      endDate: new Date("2024-03-16"),
      visibility: "PARTNER",
      countryCount: 1,
      cityCount: 1,
      distance: 24,
      budget: 700,
      rating: 5,
      status: "COMPLETED",
      coverPhoto: null,
    },
    create: {
      coupleId: couple.id,
      title: "Mount Kenya Expedition",
      slug: "mount-kenya-expedition",
      description: "A 7-day summit attempt via the Naro Moru route.",
      startDate: new Date("2024-03-10"),
      endDate: new Date("2024-03-16"),
      visibility: "PARTNER",
      countryCount: 1,
      cityCount: 1,
      distance: 24,
      budget: 700,
      rating: 5,
      status: "COMPLETED",
      members: {
        create: [
          { userId: bernard.id, role: "OWNER" },
          { userId: amara.id, role: "PARTNER" },
        ],
      },
    },
  });

  const summit =
    (await prisma.location.findFirst({
      where: { tripId: trip.id, name: "Point Lenana" },
    })) ||
    (await prisma.location.create({
      data: {
        tripId: trip.id,
        name: "Point Lenana",
        country: "Kenya",
        city: "Mount Kenya",
        latitude: -0.1521,
        longitude: 37.3084,
        arrival: new Date("2024-03-14T05:00:00Z"),
        departure: new Date("2024-03-14T09:00:00Z"),
        notes: "Summit day — 4,985m.",
        placeType: "MOUNTAIN",
      },
    }));

  await prisma.hikingTrail.upsert({
    where: {
      tripId_locationId_name: {
        tripId: trip.id,
        locationId: summit.id,
        name: "Naro Moru route to Point Lenana",
      },
    },
    update: {
      distance: 24,
      duration: 2520,
      elevationGain: 2485,
      highestPoint: 4985,
      difficulty: "HARD",
    },
    create: {
      tripId: trip.id,
      locationId: summit.id,
      name: "Naro Moru route to Point Lenana",
      distance: 24,
      duration: 2520,
      elevationGain: 2485,
      highestPoint: 4985,
      difficulty: "HARD",
    },
  }).catch(() => undefined);

  const hikeActivity =
    (await prisma.activity.findFirst({ where: { name: "Summit hike" } })) ||
    (await prisma.activity.create({
      data: { name: "Summit hike", icon: "🥾", category: "HIKE" },
    }));

  await prisma.tripActivity.upsert({
    where: { tripId_activityId: { tripId: trip.id, activityId: hikeActivity.id } },
    update: {
      completed: true,
      rating: 5,
      notes: "Machame route, 24km, hard difficulty.",
    },
    create: {
      tripId: trip.id,
      activityId: hikeActivity.id,
      completed: true,
      rating: 5,
      notes: "Machame route, 24km, hard difficulty.",
    },
  });

  await prisma.journal.findFirst({
    where: {
      tripId: trip.id,
      locationId: summit.id,
      content: {
        contains: "The summit was unlike anything I've ever experienced.",
      },
    },
  }) ||
    prisma.journal.create({
      data: {
        tripId: trip.id,
        locationId: summit.id,
        title: null,
        content:
          "The summit was unlike anything I've ever experienced. We stood at Point Lenana watching the sun burn through a sea of clouds below us.",
        mood: "AMAZED",
        weather: { temp: -4, condition: "clear" },
        aiGenerated: false,
      },
    });

  await prisma.expense.findFirst({
    where: {
      tripId: trip.id,
      amount: 280,
      description: "Mountain huts, 4 nights",
    },
  }) ||
    prisma.expense.create({
      data: {
        tripId: trip.id,
        category: "ACCOMMODATION",
        amount: 280,
        currency: "USD",
        description: "Mountain huts, 4 nights",
        paidById: bernard.id,
      },
    });

  await prisma.wishlistItem.findFirst({
    where: {
      userId: bernard.id,
      destination: "Japan — cherry blossom season",
    },
  }) ||
    prisma.wishlistItem.create({
      data: {
        userId: bernard.id,
        destination: "Japan — cherry blossom season",
        notes: "Tokyo, Kyoto, Osaka. Spring 2025.",
        priority: "HIGH",
      },
    });

  console.log("Seed complete:");
  console.log(`  users: bernard@wandr.app / amara@wandr.app (password: password123)`);
  console.log(`  trip: ${trip.title} (${trip.id})`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
