import { describe, it, expect, beforeEach, vi } from "vitest"
import { render, screen, fireEvent, waitFor } from "@testing-library/react"
import { ExcelImport } from "@/components/admin/excel-import"

describe("ExcelImport component", () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    vi.stubGlobal("fetch", vi.fn())
  })

  it("renders import button with label", () => {
    render(
      <ExcelImport
        endpoint="/api/admin/products/import"
        templateName="محصولات"
        label="بارگذاری اکسل"
      />
    )
    expect(screen.getByText("بارگذاری اکسل")).toBeDefined()
  })

  it("opens dialog and shows template download link", async () => {
    render(
      <ExcelImport
        endpoint="/api/admin/products/import"
        templateName="محصولات"
        label="بارگذاری اکسل"
        templateDownloadUrl="/templates/products-template.xlsx"
      />
    )
    fireEvent.click(screen.getByText("بارگذاری اکسل"))
    await waitFor(() => {
      expect(screen.getByText("بارگذاری فایل اکسل")).toBeDefined()
      expect(screen.getByText("دانلود فایل نمونه")).toBeDefined()
    })
  })

  it("shows success message after successful upload", async () => {
    ;(fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ created: 3, failed: 0, errors: [] }),
    })
    render(
      <ExcelImport
        endpoint="/api/admin/products/import"
        templateName="محصولات"
        label="بارگذاری اکسل"
      />
    )
    fireEvent.click(screen.getByText("بارگذاری اکسل"))

    // شبیه‌سازی انتخاب فایل
    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement
    const file = new File(["test"], "test.xlsx", { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })
    fireEvent.change(fileInput, { target: { files: [file] } })

    fireEvent.click(screen.getByText("بارگذاری"))
    await waitFor(() => {
      const results = screen.getAllByText(/مورد افزوده شد/)
      expect(results.length).toBeGreaterThan(0)
    })
  })
})
