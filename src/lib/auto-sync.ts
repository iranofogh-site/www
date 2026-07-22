import { syncAllUnsynced } from "@/lib/supabase-sync"

// Background sync: pushes locally-backed-up (unsynced) records to Supabase
// automatically, so an order placed while Supabase was unreachable is never
// lost — it syncs as soon as Supabase becomes reachable again.

const RESOURCES = ["orders", "products"]
const INTERVAL_MS = 60_000

interface GlobalWithAutoSync {
  __autoSyncStarted?: boolean
}

function getGlobal(): GlobalWithAutoSync {
  return globalThis as unknown as GlobalWithAutoSync
}

export async function flushAll(): Promise<void> {
  for (const r of RESOURCES) {
    try {
      await syncAllUnsynced(r)
    } catch {
      /* ignore — will be retried on the next tick */
    }
  }
}

let timer: ReturnType<typeof setInterval> | null = null

export function startAutoSync(): void {
  if (getGlobal().__autoSyncStarted) return
  getGlobal().__autoSyncStarted = true

  // Flush once on startup to recover anything left from a previous run.
  void flushAll()

  timer = setInterval(() => {
    void flushAll()
  }, INTERVAL_MS)

  // Don't keep the process alive solely for this timer.
  if (timer && typeof (timer as { unref?: () => void }).unref === "function") {
    ;(timer as { unref: () => void }).unref()
  }
}
