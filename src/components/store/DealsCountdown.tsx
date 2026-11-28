"use client";

import { useState, useEffect } from "react";
import { Flame, ArrowRight } from "lucide-react";

export function DealsCountdown() {
  const [timeLeft, setTimeLeft] = useState({
    hours: 14,
    minutes: 32,
    seconds: 45,
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: 59, seconds: 59 };
        if (prev.hours > 0) return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return { hours: 24, minutes: 0, seconds: 0 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section id="deals" className="py-16 bg-gradient-to-br from-neutral-950 via-neutral-900 to-neutral-950 text-white relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="bg-gradient-to-r from-amber-500/10 via-rose-500/10 to-transparent p-8 sm:p-12 rounded-3xl border border-neutral-800 flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="space-y-4 text-center lg:text-left max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/20 text-rose-400 text-xs font-bold uppercase tracking-wider border border-rose-500/30">
              <Flame className="w-3.5 h-3.5" />
              <span>Limited Stock Flash Clearance</span>
            </div>

            <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tight leading-tight">
              Up to <span className="text-amber-400">40% OFF</span> on Top Running & Derby Silhouettes
            </h2>

            <p className="text-neutral-400 text-sm sm:text-base">
              Use code <span className="text-white font-bold bg-neutral-800 px-2 py-0.5 rounded border border-neutral-700">FLASH15</span> at checkout for an extra 15% instant discount on orders above ₹2,999.
            </p>
          </div>

          {/* Countdown Clock */}
          <div className="flex flex-col items-center gap-6">
            <div className="flex items-center gap-3 text-center">
              <div className="w-20 sm:w-24 p-3 bg-neutral-900/90 border border-neutral-800 rounded-2xl">
                <div className="text-3xl sm:text-4xl font-black text-amber-400">
                  {String(timeLeft.hours).padStart(2, "0")}
                </div>
                <div className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest mt-1">
                  Hours
                </div>
              </div>
              <span className="text-2xl font-black text-neutral-600">:</span>
              <div className="w-20 sm:w-24 p-3 bg-neutral-900/90 border border-neutral-800 rounded-2xl">
                <div className="text-3xl sm:text-4xl font-black text-white">
                  {String(timeLeft.minutes).padStart(2, "0")}
                </div>
                <div className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest mt-1">
                  Minutes
                </div>
              </div>
              <span className="text-2xl font-black text-neutral-600">:</span>
              <div className="w-20 sm:w-24 p-3 bg-neutral-900/90 border border-neutral-800 rounded-2xl">
                <div className="text-3xl sm:text-4xl font-black text-rose-400">
                  {String(timeLeft.seconds).padStart(2, "0")}
                </div>
                <div className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest mt-1">
                  Seconds
                </div>
              </div>
            </div>

            <a
              href="#featured"
              className="px-8 py-3.5 bg-amber-500 hover:bg-amber-400 text-neutral-950 font-black rounded-2xl transition flex items-center gap-2 shadow-lg shadow-amber-500/20 text-sm"
            >
              <span>Grab Flash Deals</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
