import { createAdminClient } from "@/lib/supabase/admin"
import { stripMeta, markLocalSynced, listUnsynced, type LocalRecord } from "@/lib/fallback-store"

// Maps a fallback resource to its Supabase table.
const TABLES: Record<string, string> = {
  orders: "orders",
  products: "products",
}

export async function syncRecordToSupabase(
  resource: string,
  rec: LocalRecord,
): Promise<{ ok: boolean; reason?: string }> {
  const table = TABLES[resource]
  const supabase = createAdminClient()
  if (!supabase || !table) return { ok: false, reason: "Supabase در دسترس نیست" }
  const id = String(rec._id)
  const clean = stripMeta(rec)
  try {
    const { data: existing } = await supabase.from(table).select("id").eq("id", id).maybeSingle()
    if (existing) {
      const { error } = await supabase.from(table).update(clean).eq("id", id)
      if (error) return { ok: false, reason: error.message }
    } else {
      const { error } = await supabase.from(table).insert([clean])
      if (error) return { ok: false, reason: error.message }
    }
    await markLocalSynced(resource, id)
    return { ok: true }
  } catch (e) {
    return { ok: false, reason: e instanceof Error ? e.message : "خطای ناشناخته" }
  }
}

export async function syncAllUnsynced(
  resource: string,
): Promise<{ id: string; ok: boolean; reason?: string }[]> {
  const unsynced = await listUnsynced(resource)
  const results: { id: string; ok: boolean; reason?: string }[] = []
  for (const rec of unsynced) {
    const res = await syncRecordToSupabase(resource, rec)
    results.push({ id: String(rec._id), ...res })
  }
  return results
}
