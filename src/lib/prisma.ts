// Re-export Prisma client from db.ts for backward compatibility
// @/lib/prisma → @/lib/db
export { db as prisma } from "./db"
export type { Prisma } from "@prisma/client"
