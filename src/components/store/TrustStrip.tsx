"use client";

import { ShieldCheck, RefreshCw, Truck, Banknote } from "lucide-react";

export function TrustStrip() {
  const perks = [
    {
      icon: ShieldCheck,
      title: "100% Genuine Brands",
      desc: "Direct from verified authorized distributor channels",
    },
    {
      icon: RefreshCw,
      title: "7-Day Easy Exchange",
      desc: "Fast size swaps and hassle-free footwear returns",
    },
    {
      icon: Banknote,
      title: "Cash On Delivery",
      desc: "Pay comfortably at your doorstep across 18,000+ pincodes",
    },
    {
      icon: Truck,
      title: "Free Express Shipping",
      desc: "Complimentary priority courier on all orders above ₹999",
    },
  ];

  return (
    <section className="py-16 bg-white border-t border-neutral-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {perks.map((p) => {
            const Icon = p.icon;
            return (
              <div
                key={p.title}
                className="p-6 rounded-3xl bg-neutral-50 border border-neutral-100 flex items-start gap-4 hover:border-neutral-300 transition"
              >
                <div className="w-12 h-12 rounded-2xl bg-black text-white flex items-center justify-center shrink-0">
                  <Icon className="w-6 h-6 text-amber-400" />
                </div>
                <div>
                  <h4 className="font-bold text-neutral-900 text-base">{p.title}</h4>
                  <p className="text-xs text-neutral-500 mt-1 leading-relaxed">{p.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
