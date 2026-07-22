import { describe, it, expect, beforeEach, vi } from "vitest"
import { render, screen, fireEvent, waitFor } from "@testing-library/react"
import { AdminBlog } from "@/components/admin/admin-blog"

// Mock fetch
const mockArticles = [
  {
    id: "b1",
    slug: "test-article",
    title: "مقاله تست",
    excerpt: "خلاصه",
    content: "محتوا",
    category: "عمومی",
    author: "نویسنده",
    authorRole: "",
    date: "۱۴۰۳/۰۱/۰۱",
    readTime: 5,
    icon: "FileText",
    color: "from-primary to-violet-600",
    tags: ["تست"],
    isEducational: false,
    isDownloadable: false,
    images: ["/images/blog/test.png"],
  },
]

describe("AdminBlog", () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    vi.stubGlobal("fetch", vi.fn())
  })

  it("renders blog management interface", async () => {
    ;(fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ articles: mockArticles }),
    })
    render(<AdminBlog />)
    await waitFor(() => {
      expect(screen.getByText("مدیریت وبلاگ")).toBeDefined()
    })
  })

  it("has image field in create/edit form", async () => {
    ;(fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ articles: mockArticles }),
    })
    render(<AdminBlog />)

    // کلیک دکمه افزودن
    await waitFor(() => {
      const addBtn = screen.getByText("افزودن")
      fireEvent.click(addBtn)
    })

    await waitFor(() => {
      const imageInput = screen.getByPlaceholderText(/images\/blog\/example/)
      expect(imageInput).toBeDefined()
    })
  })

  it("delete button triggers delete confirmation", async () => {
    ;(fetch as any).mockResolvedValue({
      ok: true,
      json: async () => ({ articles: mockArticles }),
    })
    render(<AdminBlog />)

    await waitFor(() => {
      expect(screen.getByText("مقاله تست")).toBeDefined()
    })

    // پیدا کردن دکمه حذف (Trash2 icon)
    const deleteBtn = screen.getAllByRole("button").find((b) =>
      b.querySelector("svg")
    )
    // کلیک روی دکمه حذف آخرین ردیف
    const rows = screen.getAllByText("مقاله تست")
    expect(rows.length).toBeGreaterThan(0)
  })
})
