"use client";

import Link from "next/link"
import * as React from "react";
import { useRef, useState, useEffect, useMemo } from "react";
import type { Product } from "@/lib/types";
import { cn } from "@/lib/utils";
import { CountdownTimer } from "@/components/countdown-timer";
import { ProductCard } from "@/components/product-card";

interface FlashSaleSectionProps {
  products: Product[];
  className?: string;
  endDate?: Date; // تاریخ پایان تخفیف
  autoScrollInterval?: number; // میلی‌ثانیه
}

export function FlashSaleSection({
  products,
  className,
  endDate,
  autoScrollInterval = 3000,
}: FlashSaleSectionProps) {
  const [hydrated, setHydrated] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const autoScrollTimerRef = useRef<NodeJS.Timeout | null>(null);
  const [defaultEndDate] = useState(() => new Date(Date.now() + 24 * 60 * 60 * 1000));
  const targetDate = endDate ?? defaultEndDate;

  useEffect(() => {
    const id = setTimeout(() => setHydrated(true), 0);
    return () => clearTimeout(id);
  }, []);

  // به‌روزرسانی وضعیت دکمه‌های پیمایش (سازگار با RTL)
  const updateScrollButtons = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    const maxScroll = scrollWidth - clientWidth;
    const distFromStart = Math.abs(scrollLeft);
    setCanScrollRight(distFromStart > 1);
    setCanScrollLeft(distFromStart < maxScroll - 1);
  };

  // تابع اسکرول به چپ/راست
  const scroll = (direction: "left" | "right") => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const amount = direction === "left" ? -240 : 240;
    el.scrollBy({ left: amount, behavior: "smooth" });
  };

  // اسکرول خودکار (سازگار با RTL: پیمایش به سمت انتها منفی است)
  const startAutoScroll = () => {
    stopAutoScroll();
    if (products.length === 0) return;
    autoScrollTimerRef.current = setInterval(() => {
      const el = scrollContainerRef.current;
      if (!el) return;
      const maxScroll = el.scrollWidth - el.clientWidth;
      if (Math.abs(el.scrollLeft) >= maxScroll - 10) {
        el.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        el.scrollBy({ left: -240, behavior: "smooth" });
      }
    }, autoScrollInterval);
  };

  const stopAutoScroll = () => {
    if (autoScrollTimerRef.current) {
      clearInterval(autoScrollTimerRef.current);
      autoScrollTimerRef.current = null;
    }
  };

  // توقف اسکرول خودکار هنگام هاور
  const handleMouseEnter = () => stopAutoScroll();
  const handleMouseLeave = () => startAutoScroll();

  // شروع اسکرول خودکار پس از mount و هنگام تغییر محصولات
  useEffect(() => {
    if (hydrated && products.length > 0) {
      updateScrollButtons();
      startAutoScroll();
    }
    return () => stopAutoScroll();
  }, [hydrated, products, autoScrollInterval]);

  // اگر محصولی وجود ندارد
  if (!products || products.length === 0) {
    return null;
  }

  return (
    <section
      className={cn("w-full", className)}
      dir="rtl"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          className="relative flex flex-col md:flex-row items-stretch overflow-hidden rounded-2xl border-2 border-red-500 py-3 pr-0 md:py-5"
          style={{ background: "linear-gradient(to top, rgb(220, 38, 38), rgb(153, 27, 27))" }}
        >
          {/* بخش شگفت‌انگیز و تایمر */}
          <div className="shrink-0 flex flex-col items-center justify-center px-5 pb-4 md:pb-0 md:min-w-[160px]">
            <Link href="/products?discounted=true" className="flex flex-col items-center justify-center no-underline">
              <span className="mb-1 text-base font-black text-white">تخفیف</span>
              <div className="flex items-center justify-center w-[92px] h-[77px]">
                <svg viewBox="0 0 120 120" className="h-full w-full" aria-hidden="true">
                  <circle cx="60" cy="60" r="56" fill="#ffffff" />
                  <path d="M38 82 L60 42 L82 82" fill="none" stroke="#DC2626" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <div className="mt-2 flex items-center justify-center w-[145px] h-[70px]">
                <span className="text-lg font-black text-white">شگفت‌انگیز</span>
              </div>
              <div className="mt-1 flex items-center justify-center">
                {hydrated ? (
                  <CountdownTimer targetDate={targetDate} variant="white" compact />
                ) : (
                  <span className="text-white">...</span>
                )}
              </div>
              <div className="mt-2 flex items-center justify-center text-white">
                <span className="text-sm font-medium">مشاهده همه</span>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="me-1 rotate-180">
                  <path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </Link>
          </div>

           {/* لیست محصولات با اسکرول افقی */}
          <div className="flex-1 relative min-w-0">
            <div
              ref={scrollContainerRef}
              className="flex snap-x snap-mandatory flex-nowrap gap-3 overflow-x-auto overflow-y-hidden scroll-smooth pb-1 scrollbar-hide sm:gap-4"
              onScroll={updateScrollButtons}
            >
              {products.slice(0, 12).map((product) => (
                <div key={product.id} className="w-[220px] shrink-0 snap-start sm:w-[240px]">
                  <ProductCard product={product} flashSale />
                </div>
              ))}
            </div>

            {/* دکمه‌های پیمایش (در دسکتاپ نمایش داده می‌شوند) */}
            <div className="hidden md:flex absolute top-1/2 -translate-y-1/2 left-2 right-2 justify-between pointer-events-none">
              <button
                onClick={() => scroll("right")}
                disabled={!canScrollRight}
                className="pointer-events-auto bg-white/80 rounded-full p-2 shadow-md hover:bg-white transition disabled:opacity-30 disabled:cursor-not-allowed"
                aria-label="اسکرول به راست"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 18L15 12L9 6" />
                </svg>
              </button>
              <button
                onClick={() => scroll("left")}
                disabled={!canScrollLeft}
                className="pointer-events-auto bg-white/80 rounded-full p-2 shadow-md hover:bg-white transition disabled:opacity-30 disabled:cursor-not-allowed"
                aria-label="اسکرول به چپ"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M15 18L9 12L15 6" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}