"use client";

import { Sparkles, ArrowRight } from "lucide-react";

export function HeroBanner() {
  return (
    <section className="relative overflow-hidden bg-neutral-950 text-white py-16 md:py-24">
      {/* Background Glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-amber-500/20 to-rose-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Text Column */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-neutral-800/80 border border-neutral-700 text-amber-400 text-xs font-semibold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Season 2026 Collection Dropped</span>
            </div>

            <h1 className="text-4xl sm:text-6xl xl:text-7xl font-black tracking-tight uppercase leading-[0.95]">
              STEP BEYOND <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400">
                ALL LIMITS
              </span>
            </h1>

            <p className="text-neutral-400 text-base sm:text-lg max-w-xl mx-auto lg:mx-0 leading-relaxed">
              India&apos;s curated multi-brand footwear powerhouse. From Nike performance running to handcrafted Italian leather Oxfords and urban streetwear sneakers.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
              <a
                href="#featured"
                className="w-full sm:w-auto px-8 py-4 bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold rounded-2xl transition shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 group"
              >
                <span>Shop New Arrivals</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
              </a>

              <a
                href="#deals"
                className="w-full sm:w-auto px-8 py-4 bg-neutral-900 hover:bg-neutral-800 text-white font-semibold rounded-2xl border border-neutral-800 transition flex items-center justify-center"
              >
                Explore Sale (Up to 40% Off)
              </a>
            </div>

            {/* Micro Highlights */}
            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-neutral-800/80 text-left">
              <div>
                <div className="text-2xl font-black text-white">100%</div>
                <div className="text-xs text-neutral-400">Authentic Brands</div>
              </div>
              <div>
                <div className="text-2xl font-black text-white">7 Days</div>
                <div className="text-xs text-neutral-400">Hassle-Free Exchange</div>
              </div>
              <div>
                <div className="text-2xl font-black text-white">COD</div>
                <div className="text-xs text-neutral-400">Pan-India Delivery</div>
              </div>
            </div>
          </div>

          {/* Right Image Column */}
          <div className="lg:col-span-5 relative flex justify-center">
            <div className="relative w-full max-w-md aspect-square rounded-3xl overflow-hidden border border-neutral-800 shadow-2xl bg-neutral-900 group">
              <img
                src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1000&q=85"
                alt="Nike Air Max Crimson Runner"
                className="w-full h-full object-cover object-center group-hover:scale-105 transition duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-transparent to-transparent opacity-80" />
              <div className="absolute bottom-6 left-6 right-6 p-4 rounded-2xl bg-neutral-900/90 backdrop-blur-md border border-neutral-800 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-amber-400 uppercase tracking-widest">Featured Drop</span>
                  <h3 className="text-sm font-bold text-white">Nike Air Max Pulse</h3>
                  <p className="text-xs text-neutral-400">₹8,499 <span className="line-through text-neutral-600">₹11,999</span></p>
                </div>
                <span className="bg-amber-500/20 border border-amber-500/30 text-amber-400 text-xs px-2.5 py-1 rounded-full font-bold">
                  29% OFF
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
