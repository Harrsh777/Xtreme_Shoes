"use client";

import { Sparkles, PhoneCall } from "lucide-react";

export function AnnouncementBar() {
  return (
    <div className="bg-neutral-900 text-neutral-100 text-xs py-2 px-4 border-b border-neutral-800">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="hidden sm:flex items-center gap-2">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-neutral-400">Store Open: All-India Fast Express Delivery</span>
        </div>

        <div className="flex-1 sm:flex-initial text-center flex items-center justify-center gap-2 font-medium">
          <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span>⚡ FREE Shipping above ₹999 | Use Code <span className="font-bold text-amber-400 bg-amber-400/10 px-1.5 py-0.5 rounded">XTREME10</span> for 10% OFF</span>
        </div>

        <div className="hidden md:flex items-center gap-4 text-neutral-400">
          <a
            href="https://wa.me/919999999999"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 hover:text-emerald-400 transition"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            <span>WhatsApp Support</span>
          </a>
        </div>
      </div>
    </div>
  );
}
