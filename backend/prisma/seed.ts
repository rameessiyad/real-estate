import "dotenv/config";

import {
  PrismaClient,
  Role,
  PropertyType,
  ListingType,
  ListingStatus,
} from "../src/generated/prisma/client";

import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  const passwordHash = await bcrypt.hash("Password123!", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: {
      email: "admin@example.com",
      passwordHash,
      role: Role.ADMIN,
      profile: {
        create: {
          firstName: "Admin",
          lastName: "User",
          username: "admin",
        },
      },
    },
  });

  const seller = await prisma.user.upsert({
    where: { email: "seller@example.com" },
    update: {},
    create: {
      email: "seller@example.com",
      passwordHash,
      role: Role.USER,
      profile: {
        create: {
          firstName: "Ramees",
          lastName: "Siyad",
          username: "ramees",
          location: "Kottayam, Kerala",
        },
      },
    },
  });

  await prisma.listing.create({
    data: {
      ownerId: seller.id,
      title: "Beautiful 3BHK House",
      description: "A spacious 3 bedroom house in a quiet neighborhood.",
      propertyType: PropertyType.HOUSE,
      listingType: ListingType.SALE,
      price: 4500000,
      bedrooms: 3,
      bathrooms: 2,
      area: 1800,
      city: "Kottayam",
      state: "Kerala",
      country: "India",
      status: ListingStatus.PUBLISHED,
      images: {
        create: [
          {
            url: "https://placehold.co/800x600",
            order: 0,
          },
        ],
      },
    },
  });

  console.log("Seed complete:", {
    admin: admin.email,
    seller: seller.email,
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
