import { Prisma } from "../types/prisma";

/** Listings that appear in search. */
export const searchable: Prisma.ListingWhereInput = {
  status: "PUBLISHED",
  owner: { status: "ACTIVE" },
};

/** Listings anyone may open by id: live ones, plus sold/rented ones. */
export const publiclyVisible: Prisma.ListingWhereInput = {
  status: { in: ["PUBLISHED", "SOLD", "RENTED"] },
  owner: { status: "ACTIVE" },
};
