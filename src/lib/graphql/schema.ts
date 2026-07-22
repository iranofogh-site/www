// ─── GraphQL Schema & Resolvers ─────────────────────────────────
import { buildSchema } from "graphql"
import { prisma } from "@/lib/prisma"

const p = prisma as any

export const schema = buildSchema(`
  type Product {
    id: String!
    title: String!
    slug: String!
    description: String
    price: Float!
    salePrice: Float
    images: [String!]!
    category: Category
    tags: [String!]!
    stock: Int!
    sku: String
    status: String!
    createdAt: String!
    updatedAt: String!
  }

  type Category {
    id: String!
    name: String!
    slug: String!
    description: String
    parent: Category
    children: [Category!]!
    products: [Product!]!
  }

  type User {
    id: String!
    email: String
    phone: String
    name: String
    role: String!
    createdAt: String!
  }

  type Order {
    id: String!
    userId: String
    status: String!
    total: Float!
    items: [OrderItem!]!
    createdAt: String!
  }

  type OrderItem {
    id: String!
    productId: String!
    productTitle: String!
    quantity: Int!
    price: Float!
  }

  type BlogArticle {
    id: String!
    title: String!
    slug: String!
    content: String
    excerpt: String
    author: String!
    createdAt: String!
  }

  type DashboardStats {
    totalProducts: Int!
    totalOrders: Int!
    totalUsers: Int!
    totalRevenue: Float!
    todayOrders: Int!
    pendingOrders: Int!
    lowStockProducts: Int!
  }

  type Query {
    products(
      category: String
      search: String
      minPrice: Float
      maxPrice: Float
      tags: [String!]
      status: String
      sort: String
      limit: Int
      offset: Int
    ): [Product!]!

    product(id: String, slug: String): Product
    featuredProducts: [Product!]!
    newProducts: [Product!]!
    saleProducts: [Product!]!

    categories: [Category!]!
    category(slug: String!): Category

    orders(status: String, limit: Int, offset: Int): [Order!]!
    order(id: String!): Order
    myOrders: [Order!]!

    articles(limit: Int, offset: Int): [BlogArticle!]!
    article(slug: String!): BlogArticle

    dashboardStats: DashboardStats!
    search(query: String!): [Product!]!
  }
`)

interface Context { userId?: string }

export const resolvers = {
  async products(args: Record<string, unknown>, _context: Context) {
    const where: Record<string, unknown> = { status: "published" }
    if (args.category) where.category = { slug: args.category }
    if (args.search) {
      where.OR = [
        { title: { contains: args.search } },
        { description: { contains: args.search } },
      ]
    }
    if (args.minPrice || args.maxPrice) {
      const priceFilter: Record<string, number> = {}
      if (args.minPrice) priceFilter.gte = args.minPrice as number
      if (args.maxPrice) priceFilter.lte = args.maxPrice as number
      where.price = priceFilter
    }
    if (args.tags) where.tags = { hasSome: args.tags }
    if (args.status) where.status = args.status

    const orderBy: Record<string, string> = {}
    if (args.sort === "price_asc") orderBy.price = "asc"
    else if (args.sort === "price_desc") orderBy.price = "desc"
    else if (args.sort === "newest") orderBy.createdAt = "desc"
    else orderBy.createdAt = "desc"

    return p.product.findMany({
      where: where as any,
      orderBy,
      take: (args.limit as number) || 20,
      skip: (args.offset as number) || 0,
      include: { categoryRel: true },
    })
  },

  async product(args: { id?: string; slug?: string }) {
    const where = args.id ? { id: args.id } : { slug: args.slug }
    return p.product.findUnique({
      where: where as any,
      include: { categoryRel: true },
    })
  },

  async featuredProducts() {
    return p.product.findMany({
      where: { status: "published", featured: true },
      take: 8,
      orderBy: { createdAt: "desc" },
      include: { categoryRel: true },
    })
  },

  async newProducts() {
    return p.product.findMany({
      where: { status: "published" },
      take: 8,
      orderBy: { createdAt: "desc" },
      include: { categoryRel: true },
    })
  },

  async saleProducts() {
    return p.product.findMany({
      where: { status: "published", salePrice: { not: null } },
      take: 8,
      orderBy: { createdAt: "desc" },
      include: { categoryRel: true },
    })
  },

  async categories() {
    return p.category.findMany({
      include: { children: true, _count: { select: { products: true } } },
    })
  },

  async category(args: { slug: string }) {
    return p.category.findUnique({
      where: { slug: args.slug },
      include: { children: true, products: true },
    })
  },

  async orders(args: { status?: string; limit?: number; offset?: number }) {
    const where = args.status ? { status: args.status } : {}
    return p.order.findMany({
      where,
      take: args.limit || 20,
      skip: args.offset || 0,
      orderBy: { createdAt: "desc" },
      include: { items: true },
    })
  },

  async order(args: { id: string }) {
    return p.order.findUnique({
      where: { id: args.id },
      include: { items: true },
    })
  },

  async myOrders(_args: unknown, context: Context) {
    if (!context.userId) return []
    return p.order.findMany({
      where: { userId: context.userId },
      orderBy: { createdAt: "desc" },
      include: { items: true },
    })
  },

  async articles(args: { limit?: number; offset?: number }) {
    return p.blogArticle.findMany({
      where: { status: "published" } as any,
      take: args.limit || 10,
      skip: args.offset || 0,
      orderBy: { createdAt: "desc" },
    })
  },

  async article(args: { slug: string }) {
    return p.blogArticle.findUnique({ where: { slug: args.slug } })
  },

  async dashboardStats() {
    const [totalProducts, totalOrders, totalUsers, orders] =
      await Promise.all([
        p.product.count({ where: { status: "published" } as any }),
        p.order.count(),
        p.user.count(),
        p.order.findMany({
          select: { total: true, status: true, createdAt: true },
        }),
      ])

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    return {
      totalProducts,
      totalOrders,
      totalUsers,
      totalRevenue: orders.reduce(
        (sum, o) => sum + Number(o.total),
        0,
      ),
      todayOrders: orders.filter(
        (o) => new Date(o.createdAt) >= today,
      ).length,
      pendingOrders: orders.filter(
        (o) => o.status === "pending",
      ).length,
      lowStockProducts: 0,
    }
  },

  async search(args: { query: string }) {
    return p.product.findMany({
      where: {
        status: "published",
        OR: [
          { title: { contains: args.query } },
          { description: { contains: args.query } },
          { tags: { has: args.query } },
        ],
      } as any,
      take: 20,
      include: { categoryRel: true },
    })
  },
}
