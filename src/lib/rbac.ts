// Role-Based Access Control (RBAC) system

export type Role = "super_admin" | "admin" | "manager" | "support"

export type Permission =
  | "products.read"
  | "products.write"
  | "products.delete"
  | "orders.read"
  | "orders.write"
  | "orders.status"
  | "users.read"
  | "users.write"
  | "users.ban"
  | "discounts.read"
  | "discounts.write"
  | "discounts.delete"
  | "content.read"
  | "content.write"
  | "settings.read"
  | "settings.write"
  | "reports.read"
  | "roles.manage"

export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  super_admin: [
    "products.read",
    "products.write",
    "products.delete",
    "orders.read",
    "orders.write",
    "orders.status",
    "users.read",
    "users.write",
    "users.ban",
    "discounts.read",
    "discounts.write",
    "discounts.delete",
    "content.read",
    "content.write",
    "settings.read",
    "settings.write",
    "reports.read",
    "roles.manage",
  ],
  admin: [
    "products.read",
    "products.write",
    "products.delete",
    "orders.read",
    "orders.write",
    "orders.status",
    "users.read",
    "discounts.read",
    "discounts.write",
    "reports.read",
    "content.read",
    "content.write",
  ],
  manager: [
    "content.read",
    "content.write",
    "settings.read",
    "settings.write",
    "products.read",
  ],
  support: [
    "orders.read",
    "orders.status",
    "users.read",
  ],
}

export const ROLE_LABELS: Record<Role, string> = {
  super_admin: "سوپر ادمین",
  admin: "مدیر فروش",
  manager: "مدیر محتوا",
  support: "پشتیبانی",
}

export function hasPermission(role: Role, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false
}

export function hasAnyPermission(role: Role, permissions: Permission[]): boolean {
  return permissions.some((p) => hasPermission(role, p))
}