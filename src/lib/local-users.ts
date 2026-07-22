import fs from "fs"
import path from "path"
import crypto from "crypto"
import bcrypt from "bcryptjs"

// Standalone (Supabase-free) user store backed by a JSON file.
// Used for password-based sign up / sign in and admin panel display.

const DATA_DIR = path.join(process.cwd(), "data")
const USERS_FILE = path.join(DATA_DIR, "users.json")

export interface LocalUser {
  id: string
  name: string
  email: string
  phone: string
  passwordHash: string
  role: "user"
  banned: boolean
  points: number
  referralCode: string
  avatar?: string
  createdAt: string
  updatedAt: string
}

function ensureFile(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true })
  }
  if (!fs.existsSync(USERS_FILE)) {
    fs.writeFileSync(USERS_FILE, JSON.stringify({ users: [] }, null, 2), "utf-8")
  }
}

function readAll(): LocalUser[] {
  try {
    ensureFile()
    const raw = fs.readFileSync(USERS_FILE, "utf-8")
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed.users) ? parsed.users : []
  } catch {
    return []
  }
}

function writeAll(users: LocalUser[]): void {
  ensureFile()
  fs.writeFileSync(USERS_FILE, JSON.stringify({ users }, null, 2), "utf-8")
}

function normalizeIdentifier(raw: string): { email?: string; phone?: string } {
  const value = raw.trim()
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    return { email: value.toLowerCase() }
  }
  // Normalize phone to "98" + 10 digits (strip leading 0 or +98).
  let phone = value.replace(/[^\d]/g, "")
  if (phone.startsWith("98") && phone.length === 12) {
    // keep as-is
  } else if (phone.startsWith("0")) {
    phone = "98" + phone.slice(1)
  } else if (phone.length === 10) {
    phone = "98" + phone
  }
  return { phone }
}

export function findByEmailOrPhone(identifier: string): LocalUser | undefined {
  const { email, phone } = normalizeIdentifier(identifier)
  const users = readAll()
  return users.find((u) =>
    email ? u.email === email : phone ? u.phone === phone : false,
  )
}

export function findOrCreateByPhone(
  phone: string,
): { ok: boolean; user?: LocalUser } {
  const normalized = normalizeIdentifier(phone).phone || phone.replace(/[^\d]/g, "")
  const existing = readAll().find((u) => u.phone === normalized)
  if (existing) return { ok: true, user: existing }

  const now = new Date().toISOString()
  const user: LocalUser = {
    id: crypto.randomUUID(),
    name: "",
    email: "",
    phone: normalized,
    passwordHash: "",
    role: "user",
    banned: false,
    points: 0,
    referralCode: `REF${normalized.slice(-6)}`,
    createdAt: now,
    updatedAt: now,
  }
  const users = readAll()
  users.push(user)
  writeAll(users)
  return { ok: true, user }
}

export function createUser(
  identifier: string,
  password: string,
  name = "",
): { ok: boolean; user?: LocalUser; error?: string } {
  const { email, phone } = normalizeIdentifier(identifier)
  if (!email && !phone) {
    return { ok: false, error: "ایمیل یا شماره تماس معتبر نیست" }
  }
  if (password.length < 6) {
    return { ok: false, error: "رمز عبور باید حداقل ۶ کاراکتر باشد" }
  }
  if (findByEmailOrPhone(identifier)) {
    return { ok: false, error: "این ایمیل یا شماره قبلاً ثبت شده است" }
  }

  const now = new Date().toISOString()
  const user: LocalUser = {
    id: crypto.randomUUID(),
    name: name.trim(),
    email: email || "",
    phone: phone || "",
    passwordHash: bcrypt.hashSync(password, 10),
    role: "user",
    banned: false,
    points: 0,
    referralCode: `REF${(phone || email || "000000").replace(/[^\d]/g, "").slice(-6)}`,
    createdAt: now,
    updatedAt: now,
  }
  const users = readAll()
  users.push(user)
  writeAll(users)
  return { ok: true, user }
}

export function verifyPassword(
  identifier: string,
  password: string,
): { ok: boolean; user?: LocalUser; error?: string } {
  const user = findByEmailOrPhone(identifier)
  if (!user) {
    return { ok: false, error: "کاربری با این مشخصات یافت نشد" }
  }
  if (user.banned) {
    return { ok: false, error: "حساب کاربری مسدود شده است" }
  }
  if (!bcrypt.compareSync(password, user.passwordHash)) {
    return { ok: false, error: "رمز عبور اشتباه است" }
  }
  return { ok: true, user }
}

export function listUsers(): Omit<LocalUser, "passwordHash">[] {
  return readAll()
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
    .map(({ passwordHash, ...rest }) => rest)
}

export function setBanned(id: string, banned: boolean): boolean {
  const users = readAll()
  const idx = users.findIndex((u) => u.id === id)
  if (idx < 0) return false
  users[idx].banned = banned
  users[idx].updatedAt = new Date().toISOString()
  writeAll(users)
  return true
}

export function hasPassword(phone: string): boolean {
  const user = findByEmailOrPhone(phone)
  return !!user && !!user.passwordHash
}

export function findById(id: string): LocalUser | undefined {
  return readAll().find((u) => u.id === id)
}

export function setPassword(phone: string, password: string): { ok: boolean; error?: string; user?: LocalUser } {
  if (password.length < 6) {
    return { ok: false, error: "رمز عبور باید حداقل ۶ کاراکتر باشد" }
  }
  const users = readAll()
  const normalized = normalizeIdentifier(phone).phone || phone.replace(/[^\d]/g, "")
  const idx = users.findIndex((u) => u.phone === normalized)
  if (idx < 0) {
    return { ok: false, error: "کاربری یافت نشد" }
  }
  users[idx].passwordHash = bcrypt.hashSync(password, 10)
  users[idx].updatedAt = new Date().toISOString()
  writeAll(users)
  return { ok: true, user: users[idx] }
}

export function getUserByPhoneRaw(phone: string): LocalUser | undefined {
  const normalized = normalizeIdentifier(phone).phone || phone.replace(/[^\d]/g, "")
  return readAll().find((u) => u.phone === normalized)
}

export function updateUser(
  id: string,
  data: Partial<Pick<LocalUser, "name" | "email" | "avatar" | "phone">>,
): LocalUser | undefined {
  const users = readAll()
  const idx = users.findIndex((u) => u.id === id)
  if (idx < 0) return undefined

  const allowed: (keyof LocalUser)[] = ["name", "email", "avatar", "phone"]
  for (const key of allowed) {
    if (data[key] !== undefined) {
      ;(users[idx] as unknown as Record<string, unknown>)[key] = data[key]
    }
  }
  users[idx].updatedAt = new Date().toISOString()
  writeAll(users)
  return users[idx]
}
