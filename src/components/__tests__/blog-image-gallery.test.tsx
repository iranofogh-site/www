/* eslint-disable @next/next/no-img-element */
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";

vi.mock("next/image", () => ({
  __esModule: true,
  default: (props: any) => {
    const { alt = "", ...rest } = props || {};
    return <img alt={alt} {...rest} />;
  },
}));

vi.mock("@/components/ui/dialog", () => ({
  Dialog: ({ children, open, ...props }: any) =>
    open ? (
      <div data-testid="dialog-open" {...props}>
        {children}
      </div>
    ) : (
      <div data-testid="dialog-closed" {...props} />
    ),
  DialogContent: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  DialogTitle: ({ children, ...props }: any) => <h2 {...props}>{children}</h2>,
}));

vi.mock("@/components/icon", () => ({
  Icon: ({ name, size, ...props }: any) => <span data-testid={`icon-${name}`} {...props}>{name}</span>,
}));

vi.mock("@/lib/utils", () => ({
  cn: (...args: any[]) => args.filter(Boolean).join(" "),
}));

describe("BlogImageGallery", () => {
  it("returns null when images array is empty", async () => {
    const { BlogImageGallery } = await import("@/components/blog-image-gallery")
    const { container } = render(
      <div>
        <BlogImageGallery images={[]} title="خالی" />
      </div>,
    )
    expect(container.innerHTML).toBe("<div></div>")
  })

  it("renders gallery text and share buttons", async () => {
    const { BlogImageGallery } = await import("@/components/blog-image-gallery")
    render(<BlogImageGallery images={["/img/a.png", "/img/b.png"]} title="مقاله تست" />)

    expect(screen.getByText("تصاویر مربوط به این مقاله (2 تصویر)")).toBeDefined()
    const shareButtons = screen.getAllByLabelText("اشتراک‌گذاری")
    expect(shareButtons.length).toBe(2)
  })

  it("opens lightbox and shows counter 1 / N when first image is clicked", async () => {
    const { BlogImageGallery } = await import("@/components/blog-image-gallery")
    render(<BlogImageGallery images={["/img/a.png", "/img/b.png"]} title="تست" />)

    const allButtons = screen.getAllByRole("button")
    fireEvent.click(allButtons[0]!)

    await waitFor(() => {
      expect(screen.getByTestId("dialog-open")).toBeDefined()
    })
    expect(screen.getByText(/\/ 2$/)).toBeDefined()
  })

  it("navigates next and previous in lightbox", async () => {
    const { BlogImageGallery } = await import("@/components/blog-image-gallery")
    render(<BlogImageGallery images={["/a.png", "/b.png", "/c.png"]} title="تست" />)

    fireEvent.click(screen.getAllByRole("button")[0]!)

    await waitFor(() => {
      expect(screen.getByTestId("dialog-open")).toBeDefined()
    })

    const dialog = screen.getByTestId("dialog-open")
    const dialogButtons = dialog.querySelectorAll("button")

    const chevronRight = dialogButtons[0]!
    const chevronLeft = dialogButtons[1]!

    fireEvent.click(chevronLeft)

    await waitFor(() => {
      expect(screen.getByText(/2 \/ 3/)).toBeDefined()
    })

    fireEvent.click(chevronRight)

    await waitFor(() => {
      expect(screen.getByText(/1 \/ 3/)).toBeDefined()
    })
  })

  it("closes lightbox when close button is clicked", async () => {
    const { BlogImageGallery } = await import("@/components/blog-image-gallery")
    render(<BlogImageGallery images={["/img/a.png"]} title="تست" />)

    fireEvent.click(screen.getAllByRole("button")[0]!)

    await waitFor(() => {
      expect(screen.getByTestId("dialog-open")).toBeDefined()
    })

    const lightboxButtons = screen.getAllByRole("button")
    fireEvent.click(lightboxButtons[2]!)

    await waitFor(() => {
      expect(screen.getByTestId("dialog-closed")).toBeDefined()
    })
  })
})

describe("BlogUtils", () => {
  it("getBlogArticleImages returns an array of up to 4 images", async () => {
    const { getBlogArticleImages } = await import("@/lib/blog-utils")
    const result = getBlogArticleImages("test-slug", 0, [])
    expect(Array.isArray(result)).toBe(true)
    expect(result.length).toBeGreaterThanOrEqual(1)
    expect(result.length).toBeLessThanOrEqual(4)
  })
})
