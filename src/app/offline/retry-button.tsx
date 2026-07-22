"use client"

export function RetryButton() {
  return (
    <button
      onClick={() => window.location.reload()}
      className="inline-flex w-full items-center justify-center rounded-lg bg-blue-600 px-6 py-3 text-white shadow transition hover:bg-blue-700"
    >
      تلاش مجدد
    </button>
  )
}
