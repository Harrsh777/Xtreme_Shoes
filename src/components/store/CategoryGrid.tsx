"use client";

import { CATEGORIES } from "@/data/mock-products";
import { ArrowUpRight } from "lucide-react";

export function CategoryGrid() {
  return (
    <section id="categories" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-amber-600 block mb-2">
              Curated Collections
            </span>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-neutral-950 uppercase">
              Shop By Footwear Category
            </h2>
          </div>
          <p className="text-sm text-neutral-500 mt-2 sm:mt-0 max-w-xs">
            Engineered silhouettes designed for sport, luxury, casual weekends, and rugged expeditions.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {CATEGORIES.map((cat, idx) => (
            <a
              key={cat.id}
              href="#featured"
              className={`group relative overflow-hidden rounded-3xl border border-neutral-200 shadow-sm bg-neutral-950 ${
                idx === 0 ? "sm:col-span-2 lg:col-span-2 aspect-[16/9]" : "aspect-[4/3]"
              }`}
            >
              <img
                src={cat.image}
                alt={cat.name}
                className="w-full h-full object-cover object-center group-hover:scale-105 transition duration-700 opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-neutral-950/90 via-neutral-950/30 to-transparent" />

              <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between">
                <div>
                  <span className="text-xs font-bold text-amber-400 uppercase tracking-wider block mb-1">
                    {cat.itemCount}
                  </span>
                  <h3 className="text-2xl font-black text-white uppercase">{cat.name}</h3>
                </div>
                <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white group-hover:bg-amber-400 group-hover:text-black transition">
                  <ArrowUpRight className="w-5 h-5" />
                </div>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
