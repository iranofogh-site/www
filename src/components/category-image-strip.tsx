"use client";

import Image from "next/image";
import Link from "next/link";
import { categories } from "@/data/categories";

export function CategoryImageStrip() {
  return (
    <section
      aria-label="دسته‌بندی‌های کامپیوتر و تجهیزات جانبی"
      className="mx-auto w-full px-3 sm:px-4 lg:h-[300px] lg:w-[1250px] lg:translate-y-[20px] lg:px-0"
    >
      <div className="grid grid-cols-4 gap-2 sm:gap-3 lg:grid-cols-4 lg:flex lg:flex-nowrap lg:justify-center lg:gap-[50px]">
        {categories.map((category) => (
          <Link
            key={category.id}
            href={`/category/${category.id}`}
            aria-label={category.title}
            className="group relative aspect-square w-full max-w-full overflow-hidden [perspective:1000px] lg:h-[240px] lg:w-[240px] lg:translate-y-[20px]"
          >
            <div className="relative h-full w-full transition-transform duration-500 [transform-style:preserve-3d] group-hover:[transform:rotateY(180deg)]">
              <div className="absolute inset-0 [backface-visibility:hidden]">
                <div className="relative flex h-full w-full items-center justify-center">
                  <Image
                    src={category.image}
                    alt={category.title}
                    title={category.title}
                    fill
                    sizes="(max-width: 1024px) 25vw, 240px"
                    className="inline-block h-full w-full object-cover"
                  />
                </div>
              </div>

              <div
                className="absolute inset-0 flex items-center justify-center bg-white/90 p-2 [backface-visibility:hidden] [transform:rotateY(180deg)]"
                aria-hidden="true"
              >
                <span className="text-center text-sm font-medium text-neutral-800 ellipsis-2">
                  {category.title}
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
