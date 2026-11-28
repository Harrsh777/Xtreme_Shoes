"use client";

import { BRANDS } from "@/data/mock-products";

export function BrandStrip() {
  return (
    <section id="brands" className="py-12 bg-neutral-100 border-y border-neutral-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-6">
          <span className="text-xs font-bold uppercase tracking-widest text-neutral-500">
            Authorized Retailer & Official Partners
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-12">
          {BRANDS.map((brand) => (
            <div
              key={brand.name}
              className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-white border border-neutral-200 shadow-sm hover:border-black transition"
            >
              <div className="font-black text-base sm:text-lg tracking-wider text-neutral-900 uppercase">
                {brand.logo}
              </div>
              <span className="text-[10px] uppercase font-bold text-neutral-400 hidden sm:inline">
                • {brand.tag}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
