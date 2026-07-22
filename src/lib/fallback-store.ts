import { promises as fs } from "fs"
import path from "path"

// Local fallback store: persists critical writes to disk BEFORE touching Supabase.
// If Supabase is unreachable, this store becomes the source of truth and can be
// re-synced later from the admin "Backups" panel.
//
// Layout: .data/backups/<resource>.json  ->  LocalRecord[]

const BASE_DIR = path.join(process.cwd(), ".data", "backups")

export interface LocalRecord {
  [key: string]: unknown
  _id: string
  _synced: boolean
  _updatedAt: string
  _createdAt: string
}

const META_FIELDS = ["_id", "_synced", "_updatedAt", "_createdAt"] as const

// Serialize writes per resource to avoid read-modify-write races.
const locks: Record<string, Promise<unknown>> = {}

function withLock<T>(resource: string, fn: () => Promise<T>): Promise<T> {
  const prev = locks[resource] || Promise.resolve()
  const run = prev.then(() => fn())
  // Never let a rejected task break the chain for subsequent writes.
  locks[resource] = run.then(
    () => undefined,
    () => undefined,
  )
  return run
}

function fileFor(resource: string): string {
  const safe = resource.replace(/[^a-z0-9_-]/gi, "_")
  return path.join(BASE_DIR, `${safe}.json`)
}

async function readAll(resource: string): Promise<LocalRecord[]> {
  try {
    const raw = await fs.readFile(fileFor(resource), "utf8")
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as LocalRecord[]) : []
  } catch {
    return []
  }
}

async function writeAll(resource: string, records: LocalRecord[]): Promise<void> {
  await fs.mkdir(BASE_DIR, { recursive: true })
  await fs.writeFile(fileFor(resource), JSON.stringify(records, null, 2), "utf8")
}

export function stripMeta(record: LocalRecord): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(record)) {
    if (!(META_FIELDS as readonly string[]).includes(k)) out[k] = v
  }
  return out
}

export async function upsertLocal(
  resource: string,
  item: Record<string, unknown>,
  synced = false,
): Promise<LocalRecord> {
  const id = String(item.id)
  if (!id) throw new Error("upsertLocal requires an `id` field")
  return withLock(resource, async () => {
    const records = await readAll(resource)
    const now = new Date().toISOString()
    const idx = records.findIndex((r) => String(r._id) === id)
    const rec: LocalRecord = {
      ...item,
      _id: id,
      _synced: synced,
      _updatedAt: now,
      _createdAt: idx >= 0 ? records[idx]._createdAt : now,
    }
    if (idx >= 0) records[idx] = rec
    else records.unshift(rec)
    await writeAll(resource, records)
    return rec
  })
}

export async function markLocalSynced(resource: string, id: string): Promise<void> {
  return withLock(resource, async () => {
    const records = await readAll(resource)
    const idx = records.findIndex((r) => String(r._id) === id)
    if (idx >= 0) {
      records[idx] = {
        ...records[idx],
        _synced: true,
        _updatedAt: new Date().toISOString(),
      }
      await writeAll(resource, records)
    }
  })
}

export async function getLocalById(
  resource: string,
  id: string,
): Promise<LocalRecord | null> {
  const records = await readAll(resource)
  return records.find((r) => String(r._id) === id) || null
}

export async function listUnsynced(resource: string): Promise<LocalRecord[]> {
  const records = await readAll(resource)
  return records.filter((r) => !r._synced)
}

export async function listAll(resource: string): Promise<LocalRecord[]> {
  return readAll(resource)
}

export async function countUnsynced(resource: string): Promise<number> {
  const records = await readAll(resource)
  return records.filter((r) => !r._synced).length
}
