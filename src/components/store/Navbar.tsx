"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, ShoppingBag, Heart, Menu, X, User } from "lucide-react";
import { MOCK_PRODUCTS } from "@/data/mock-products";
import { formatINR } from "@/lib/money";
import { useAuth } from "@/context/AuthContext";

interface NavbarProps {
  cartCount: number;
  wishlistCount: number;
  onOpenCart: () => void;
  onOpenWishlist?: () => void;
}

export function Navbar({ cartCount, wishlistCount, onOpenCart }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const { user, openAuthModal } = useAuth();

  const searchResults = searchQuery.trim()
    ? MOCK_PRODUCTS.filter((p) =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.category.toLowerCase().includes(searchQuery.toLowerCase())
      ).slice(0, 4)
    : [];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-neutral-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Mobile menu trigger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 text-neutral-700 hover:text-black focus:outline-none"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>

          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-black flex items-center justify-center text-white font-black text-xl tracking-tighter shadow-md">
              X
            </div>
            <div>
              <span className="text-xl sm:text-2xl font-black tracking-tight text-neutral-950 uppercase block leading-none">
                XTREME<span className="text-amber-500">SHOES</span>
              </span>
              <span className="text-[10px] font-semibold tracking-widest text-neutral-400 uppercase block mt-0.5">
                Multi-Brand Footwear
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-8 font-semibold text-sm text-neutral-700">
            <Link href="/#categories" className="hover:text-black transition">
              Categories
            </Link>
            <Link href="/#featured" className="hover:text-black transition">
              New Arrivals
            </Link>
            <Link href="/#featured" className="hover:text-black transition">
              Men
            </Link>
            <Link href="/#featured" className="hover:text-black transition">
              Women
            </Link>
            <Link href="/#brands" className="hover:text-black transition">
              Brands
            </Link>
            <Link href="/#deals" className="text-rose-600 font-bold hover:text-rose-700 flex items-center gap-1 transition">
              <span>Sale</span>
              <span className="bg-rose-100 text-rose-700 text-[10px] px-1.5 py-0.5 rounded-full font-extrabold uppercase">
                Up to 40%
              </span>
            </Link>
          </nav>

          {/* Right Action Icons */}
          <div className="flex items-center gap-2 sm:gap-3.5">
            {/* Search Toggle */}
            <button
              onClick={() => setSearchOpen(!searchOpen)}
              className="p-2 text-neutral-700 hover:text-black hover:bg-neutral-100 rounded-full transition"
              aria-label="Search"
            >
              <Search className="w-5 h-5" />
            </button>

            {/* Wishlist Link (Points to /account or triggers modal) */}
            {user ? (
              <Link
                href="/account?tab=wishlist"
                className="p-2 text-neutral-700 hover:text-black hover:bg-neutral-100 rounded-full transition relative"
                aria-label="Wishlist"
              >
                <Heart className="w-5 h-5" />
                {wishlistCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {wishlistCount}
                  </span>
                )}
              </Link>
            ) : (
              <button
                onClick={() => openAuthModal("Sign up to save items to your wishlist")}
                className="p-2 text-neutral-700 hover:text-black hover:bg-neutral-100 rounded-full transition relative"
                aria-label="Wishlist"
              >
                <Heart className="w-5 h-5" />
                {wishlistCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {wishlistCount}
                  </span>
                )}
              </button>
            )}

            {/* Customer Account Icon / Button */}
            {user ? (
              <Link
                href="/account"
                className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-900 text-xs font-bold transition border border-neutral-200"
              >
                <div className="w-5 h-5 rounded-full bg-black text-white text-[10px] flex items-center justify-center font-black">
                  {user.fullName.charAt(0).toUpperCase()}
                </div>
                <span className="hidden md:inline">{user.fullName.split(" ")[0]}</span>
              </Link>
            ) : (
              <button
                onClick={() => openAuthModal("Sign up with your name, email & phone to manage your orders & bag")}
                className="p-2 text-neutral-700 hover:text-black hover:bg-neutral-100 rounded-full transition flex items-center gap-1.5"
                title="Sign In / Register"
              >
                <User className="w-5 h-5" />
              </button>
            )}

            {/* Admin Dashboard shortcut */}
            <Link
              href="/admin/visitors"
              className="hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-800 text-[11px] font-bold transition border border-neutral-300"
              title="Open Admin Dashboard"
            >
              <span>Admin</span>
            </Link>

            {/* Cart Trigger */}
            <button
              onClick={onOpenCart}
              className="flex items-center gap-2.5 bg-neutral-950 text-white px-4 py-2.5 rounded-full hover:bg-neutral-800 transition font-medium text-sm shadow-sm"
              aria-label="Open cart"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">Cart</span>
              <span className="w-5 h-5 rounded-full bg-amber-500 text-neutral-950 text-xs font-black flex items-center justify-center">
                {cartCount}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Expandable Search Overlay */}
      {searchOpen && (
        <div className="border-t border-neutral-200 bg-neutral-50 px-4 py-4 transition-all">
          <div className="max-w-3xl mx-auto">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by brand (Nike, Puma), category (running, formal, sneakers)..."
                className="w-full bg-white border border-neutral-300 rounded-2xl pl-12 pr-10 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black"
                autoFocus
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-black text-xs font-bold"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Instant Search Results Dropdown */}
            {searchResults.length > 0 && (
              <div className="mt-3 bg-white border border-neutral-200 rounded-2xl shadow-lg p-2 divide-y divide-neutral-100">
                {searchResults.map((item) => (
                  <div key={item.id} className="p-3 flex items-center justify-between hover:bg-neutral-50 rounded-xl transition">
                    <div className="flex items-center gap-3">
                      <img src={item.images[0]} alt={item.name} className="w-12 h-12 object-cover rounded-lg" />
                      <div>
                        <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider">{item.brand}</span>
                        <h4 className="text-sm font-semibold text-neutral-900">{item.name}</h4>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-bold text-neutral-900">{formatINR(item.basePricePaise)}</div>
                      <span className="text-xs text-amber-600 font-medium">In Stock</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-neutral-200 bg-white px-4 pt-3 pb-6 space-y-3">
          {user ? (
            <Link
              href="/account"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-3 p-3 bg-neutral-50 rounded-2xl border border-neutral-200 font-bold text-neutral-900"
            >
              <div className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center font-bold text-xs">
                {user.fullName.charAt(0)}
              </div>
              <div>
                <div className="text-sm">{user.fullName}</div>
                <div className="text-[11px] text-neutral-400 font-normal">View My Orders & Wishlist</div>
              </div>
            </Link>
          ) : (
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                openAuthModal("Sign up or log in to manage your orders");
              }}
              className="w-full text-left py-2.5 px-3 bg-neutral-900 text-white rounded-xl text-sm font-bold flex items-center justify-between"
            >
              <span>Sign In / Create Account</span>
              <User className="w-4 h-4" />
            </button>
          )}

          <Link
            href="/#categories"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-base font-semibold text-neutral-800 border-b border-neutral-100"
          >
            All Categories
          </Link>
          <Link
            href="/#featured"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-base font-semibold text-neutral-800 border-b border-neutral-100"
          >
            New Arrivals
          </Link>
          <Link
            href="/#brands"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-base font-semibold text-neutral-800 border-b border-neutral-100"
          >
            Top Brands (Nike, Adidas, Puma)
          </Link>
          <Link
            href="/#deals"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-base font-bold text-rose-600"
          >
            ⚡ Flash Deals & Discounts
          </Link>
        </div>
      )}
    </header>
  );
}
