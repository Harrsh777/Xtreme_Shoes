"use client";

import Link from "next/link";
import { PhoneCall, Mail, MapPin } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-neutral-950 text-neutral-400 pt-16 pb-12 border-t border-neutral-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 mb-12">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-white text-black flex items-center justify-center font-black text-lg">
                X
              </div>
              <span className="text-xl font-black tracking-tight text-white uppercase">
                XTREME<span className="text-amber-500">SHOES</span>
              </span>
            </Link>
            <p className="text-sm text-neutral-400 max-w-sm leading-relaxed">
              India&apos;s premier multi-brand footwear boutique. Curating authenticated running shoes, formal Italian Oxfords, streetwear sneakers, and outdoor boots.
            </p>
            <div className="flex items-center gap-3 pt-2 text-white">
              <span className="px-3 py-1 rounded-full bg-neutral-900 border border-neutral-800 text-xs text-neutral-300 font-medium">
                @xtremeshoes.official
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-widest mb-4">
              Categories
            </h4>
            <ul className="space-y-2 text-sm">
              <li><a href="#featured" className="hover:text-white transition">Formal & Derby</a></li>
              <li><a href="#featured" className="hover:text-white transition">Running & Sports</a></li>
              <li><a href="#featured" className="hover:text-white transition">Casual Sneakers</a></li>
              <li><a href="#featured" className="hover:text-white transition">Outdoor Boots</a></li>
              <li><a href="#featured" className="hover:text-white transition">Comfort Slides</a></li>
            </ul>
          </div>

          {/* Customer Care */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-widest mb-4">
              Customer Care
            </h4>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="hover:text-white transition">Track Order</a></li>
              <li><a href="#" className="hover:text-white transition">Shipping Policy</a></li>
              <li><a href="#" className="hover:text-white transition">Return & Exchange (7 Days)</a></li>
              <li><a href="#" className="hover:text-white transition">Size Conversion Chart</a></li>
              <li><a href="#" className="hover:text-white transition">Contact Us</a></li>
            </ul>
          </div>

          {/* Store Location */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-widest mb-4">
              Flagship Store
            </h4>
            <div className="space-y-3 text-xs leading-relaxed">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <span>Shop 14-16, Commercial Hub, Hazratganj, Lucknow, UP 226001</span>
              </div>
              <div className="flex items-center gap-2">
                <PhoneCall className="w-4 h-4 text-amber-500 shrink-0" />
                <span>+91 99999 99999</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-amber-500 shrink-0" />
                <span>support@xtremeshoes.in</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-neutral-900 flex flex-col sm:flex-row items-center justify-between text-xs text-neutral-500 gap-4">
          <p>© 2026 Xtreme Shoes Retail Pvt. Ltd. All rights reserved. GSTIN: 09AAAAA0000A1Z5</p>
          <div className="flex items-center gap-6">
            <a href="#" className="hover:text-white transition">Privacy Policy</a>
            <a href="#" className="hover:text-white transition">Terms of Service</a>
            <a href="#" className="hover:text-white transition">GST Invoice Rules</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
