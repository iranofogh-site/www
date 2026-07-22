/**
 * Database abstraction layer.
 *
 * Strategy: Supabase-first, Prisma fallback.
 * New code → use @/lib/supabase/* directly
 * Legacy admin routes → import { db } from "./db" (this file)
 *
 * Phase 1 (current): Symlink to Prisma client (legacy MySQL models).
 * Phase 2: Migrate all Prisma models to Supabase tables, remove Prisma dependency.
 */

import { PrismaClient } from "@prisma/client"

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

function createPrismaClient() {
  return new PrismaClient({
    log: process.env.NODE_ENV !== "production" ? ["warn", "error"] : ["error"],
  })
}

export const db =
  globalForPrisma.prisma ?? createPrismaClient()

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db
