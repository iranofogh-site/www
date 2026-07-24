import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { requireAdminAuth } from "@/lib/admin-auth"

export async function GET(request: Request) {
  const adminAuth = requireAdminAuth(request)
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const tables = await db.$queryRaw`
      SELECT TABLE_NAME, TABLE_ROWS, DATA_LENGTH, ENGINE
      FROM information_schema.TABLES
      WHERE TABLE_SCHEMA = (SELECT DATABASE())
      ORDER BY TABLE_NAME
    ` as {
      TABLE_NAME: string; TABLE_ROWS: bigint; DATA_LENGTH: bigint; ENGINE: string
    }[]

    const tableDetails = tables.map((t) => ({
      name: t.TABLE_NAME,
      rows: Number(t.TABLE_ROWS),
      size: formatBytes(Number(t.DATA_LENGTH)),
      engine: t.ENGINE,
    }))

    const totalSize = tables.reduce((sum, t) => sum + Number(t.DATA_LENGTH), 0)
    const totalRows = tables.reduce((sum, t) => sum + Number(t.TABLE_ROWS), 0)

    return NextResponse.json({
      size: formatBytes(totalSize),
      tables: tables.length,
      rows: totalRows,
      tableDetails,
    })
  } catch {
    try {
      const tables = await db.$queryRawUnsafe(
        `SELECT name FROM sqlite_master WHERE type='table' ORDER BY name`
      ) as { name: string }[]
      const tableDetails: { name: string; rows: number; size: string; engine: string }[] = []
      for (const t of tables) {
        const count = await db.$queryRawUnsafe(
          `SELECT COUNT(*) as cnt FROM "${t.name}"`
        ) as { cnt: number }[]
        tableDetails.push({ name: t.name, rows: Number(count[0]?.cnt || 0), size: "-", engine: "SQLite" })
      }
      return NextResponse.json({
        size: "-",
        tables: tables.length,
        rows: tableDetails.reduce((s, t) => s + t.rows, 0),
        tableDetails,
      })
    } catch {
      return NextResponse.json({ error: "خطا در دریافت اطلاعات دیتابیس" }, { status: 500 })
    }
  }
}

export async function POST(request: Request) {
  const adminAuth = requireAdminAuth(request, "settings.write")
  if (adminAuth instanceof NextResponse) return adminAuth

  try {
    const { searchParams } = new URL(request.url)
    const action = searchParams.get("action")

    switch (action) {
      case "optimize": {
        if (process.env.DATABASE_URL?.startsWith("mysql")) {
          const tables = await db.$queryRawUnsafe(
            `SELECT TABLE_NAME FROM information_schema.TABLES WHERE TABLE_SCHEMA = (SELECT DATABASE())`
          ) as { TABLE_NAME: string }[]
          for (const t of tables) {
            await db.$executeRawUnsafe(`OPTIMIZE TABLE \`${t.TABLE_NAME}\``)
          }
          return NextResponse.json({ message: `${tables.length} جدول بهینه شدند` })
        }
        await db.$executeRawUnsafe(`VACUUM`)
        return NextResponse.json({ message: "پایگاه داده بهینه شد" })
      }

      case "clean": {
        const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
        try { await db.$executeRawUnsafe(`DELETE FROM "AdminLog" WHERE "createdAt" < $1`, thirtyDaysAgo) }
        catch { /* table may not exist */ }
        try { await db.$executeRawUnsafe(`DELETE FROM "Session" WHERE "expiresAt" < $1`, thirtyDaysAgo) }
        catch { /* table may not exist */ }
        return NextResponse.json({ message: "اطلاعات قدیمی پاکسازی شدند" })
      }

      case "search_replace": {
        const body = await request.json()
        const { search, replace } = body
        if (!search) return NextResponse.json({ error: "متن جستجو الزامی است" }, { status: 400 })

        const tables = await db.$queryRawUnsafe(
          `SELECT TABLE_NAME, COLUMN_NAME FROM information_schema.COLUMNS
           WHERE TABLE_SCHEMA = (SELECT DATABASE())
           AND DATA_TYPE IN ('varchar', 'text', 'longtext', 'mediumtext', 'char')`
        ) as { TABLE_NAME: string; COLUMN_NAME: string }[]

        let updated = 0
        for (const col of tables) {
          try {
            const result = await db.$executeRawUnsafe(
              `UPDATE \`${col.TABLE_NAME}\` SET \`${col.COLUMN_NAME}\` = REPLACE(\`${col.COLUMN_NAME}\`, $1, $2)
               WHERE \`${col.COLUMN_NAME}\` LIKE $3`,
              search, replace || "", `%${search}%`
            )
            updated += result || 0
          } catch { /* skip */ }
        }

        return NextResponse.json({ message: `${updated} رکورد بروزرسانی شد` })
      }

      default:
        return NextResponse.json({ error: "عملیات نامعتبر" }, { status: 400 })
    }
  } catch {
    return NextResponse.json({ error: "خطا در عملیات دیتابیس" }, { status: 500 })
  }
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return "۰"
  const units = ["B", "KB", "MB", "GB"]
  const i = Math.floor(Math.log(bytes) / Math.log(1024))
  return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${units[i]}`
}
