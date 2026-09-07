// The Prisma 7 `prisma-client` generator outputs plain TypeScript into
// src/generated/prisma (see prisma/schema.prisma). Everything outside of
// config/database.ts should import types/enums from here rather than
// reaching into src/generated directly, so the output path only needs
// to be known in one place.
export * from "../generated/prisma/client";
