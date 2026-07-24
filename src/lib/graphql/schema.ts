// ─── GraphQL Schema & Resolvers ─────────────────────────────────
import { buildSchema } from "graphql"
import { prisma } from "@/lib/prisma"
import type { Prisma } from "@prisma/client"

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

    return prisma.product.findMany({
      where: where as Prisma.ProductWhereInput,
      orderBy,
      take: (args.limit as number) || 20,
      skip: (args.offset as number) || 0,
      include: { categoryRel: true },
    })
  },

  async product(args: { id?: string; slug?: string }) {
    const where = args.id ? { id: args.id } : { slug: args.slug }
    return prisma.product.findUnique({
      where: where as Prisma.ProductWhereUniqueInput,
      include: { categoryRel: true },
    })
  },

  async featuredProducts() {
    return prisma.product.findMany({
      where: { status: "published", featured: true } as Prisma.ProductWhereInput,
      take: 8,
      orderBy: { createdAt: "desc" },
      include: { categoryRel: true },
    })
  },

  async newProducts() {
    return prisma.product.findMany({
      where: { status: "published" } as Prisma.ProductWhereInput,
      take: 8,
      orderBy: { createdAt: "desc" },
      include: { categoryRel: true },
    })
  },

  async saleProducts() {
    return prisma.product.findMany({
      where: { status: "published", salePrice: { not: null } } as Prisma.ProductWhereInput,
      take: 8,
      orderBy: { createdAt: "desc" },
      include: { categoryRel: true },
    })
  },

  async categories() {
    return prisma.category.findMany({
      include: { children: true, _count: { select: { products: true } } },
    })
  },

  async category(args: { slug: string }) {
    return prisma.category.findUnique({
      where: { slug: args.slug },
      include: { children: true, products: true },
    })
  },

  async orders(args: { status?: string; limit?: number; offset?: number }) {
    const where = args.status ? { status: args.status } : {}
    return prisma.order.findMany({
      where,
      take: args.limit || 20,
      skip: args.offset || 0,
      orderBy: { createdAt: "desc" },
      include: { items: true },
    })
  },

  async order(args: { id: string }) {
    return prisma.order.findUnique({
      where: { id: args.id },
      include: { items: true },
    })
  },

  async myOrders(_args: unknown, context: Context) {
    if (!context.userId) return []
    return prisma.order.findMany({
      where: { userId: context.userId },
      orderBy: { createdAt: "desc" },
      include: { items: true },
    })
  },

  async articles(args: { limit?: number; offset?: number }) {
    return prisma.blogArticle.findMany({
      where: { status: "published" } as Prisma.BlogArticleWhereInput,
      take: args.limit || 10,
      skip: args.offset || 0,
      orderBy: { createdAt: "desc" },
    })
  },

  async article(args: { slug: string }) {
    return prisma.blogArticle.findUnique({ where: { slug: args.slug } })
  },

  async dashboardStats() {
    const [totalProducts, totalOrders, totalUsers, orders] =
      await Promise.all([
        prisma.product.count({ where: { status: "published" } as Prisma.ProductWhereInput }),
        prisma.order.count(),
        prisma.user.count(),
        prisma.order.findMany({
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
    return prisma.product.findMany({
      where: {
        status: "published",
        OR: [
          { title: { contains: args.query } },
          { description: { contains: args.query } },
          { tags: { has: args.query } },
        ],
      } as Prisma.ProductWhereInput,
      take: 20,
      include: { categoryRel: true },
    })
  },
}
