"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useStore } from "@/context/StoreContext";
import { useAuth } from "@/context/AuthContext";

export function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { cartTotals, wish, openCart } = useStore();
  const { user, openAuthModal } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);

  const isHomePage = pathname === "/";

  useEffect(() => {
    if (!isHomePage) return;

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 450);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isHomePage]);

  const handleAccountClick = (e: React.MouseEvent) => {
    if (!user) {
      e.preventDefault();
      openAuthModal("Sign up to access your orders, wishlist and saved addresses", () => {
        router.push("/account");
      });
    }
  };

  const handleWishlistClick = () => {
    if (!user) {
      openAuthModal("Sign up with name, email and mobile to see your saved wishlist", () => {
        router.push("/account?tab=wishlist");
      });
    } else {
      router.push("/account?tab=wishlist");
    }
  };

  const closeMenus = () => {
    setIsMobileMenuOpen(false);
    setActiveDropdown(null);
  };

  const navContainerClass = isHomePage
    ? (isScrolled ? "home-nav-visible" : "home-nav-hidden")
    : "";

  return (
    <div className={navContainerClass}>
      <div className="top-note">
        Free delivery over <b>₹999</b>, cash on delivery and 7-day size exchange
      </div>

      <header className="site" onMouseLeave={() => setActiveDropdown(null)}>
        <div className="wrap nav">
          <Link href="/" className="logo" onClick={closeMenus} aria-label="Xtreme Shoes home">
            <b>Xtreme</b>
            <span>Shoes</span>
          </Link>

          {/* Desktop Navigation Links */}
          <ul className={`nav-links ${isMobileMenuOpen ? "open" : ""}`} id="navLinks">
            {/* MEN */}
            <li
              className="nav-item-dropdown"
              onMouseEnter={() => setActiveDropdown("men")}
              style={{ position: "relative" }}
            >
              <Link
                href="/c/men"
                onClick={closeMenus}
                className="nav-top-btn"
                style={{
                  display: "inline-block",
                  padding: "10px 14px",
                  fontWeight: 600,
                  fontSize: "15px",
                  textDecoration: "none",
                }}
              >
                Men
              </Link>
            </li>

            {/* WOMEN */}
            <li
              className="nav-item-dropdown"
              onMouseEnter={() => setActiveDropdown("women")}
              style={{ position: "relative" }}
            >
              <Link
                href="/c/women"
                onClick={closeMenus}
                className="nav-top-btn"
                style={{
                  display: "inline-block",
                  padding: "10px 14px",
                  fontWeight: 600,
                  fontSize: "15px",
                  textDecoration: "none",
                }}
              >
                Women
              </Link>
            </li>

            {/* KIDS */}
            <li
              className="nav-item-dropdown"
              onMouseEnter={() => setActiveDropdown("kids")}
              style={{ position: "relative" }}
            >
              <Link
                href="/c/kids"
                onClick={closeMenus}
                className="nav-top-btn"
                style={{
                  display: "inline-block",
                  padding: "10px 14px",
                  fontWeight: 600,
                  fontSize: "15px",
                  textDecoration: "none",
                }}
              >
                Kids
              </Link>
            </li>

            {/* BRANDS */}
            <li
              className="nav-item-dropdown"
              onMouseEnter={() => setActiveDropdown("brands")}
              style={{ position: "relative" }}
            >
              <button
                type="button"
                className="nav-top-btn"
                onClick={() => setActiveDropdown(activeDropdown === "brands" ? null : "brands")}
                style={{
                  background: "none",
                  border: 0,
                  padding: "10px 14px",
                  fontWeight: 600,
                  fontSize: "15px",
                  cursor: "pointer",
                }}
              >
                Brands
              </button>
            </li>

            {/* SALE */}
            <li>
              <Link
                href="/sale"
                onClick={closeMenus}
                className="sale"
                style={{
                  display: "inline-block",
                  padding: "10px 14px",
                  fontWeight: 700,
                  fontSize: "15px",
                  textDecoration: "none",
                  color: "var(--tag)",
                }}
              >
                Sale
              </Link>
            </li>
          </ul>

          {/* Right Action Icons */}
          <div className="nav-icons">
            <Link href="/search" className="icon-btn" aria-label="Search shoes">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
            </Link>

            <Link
              href="/account"
              className="icon-btn"
              onClick={handleAccountClick}
              aria-label={user ? `Account (${user.fullName})` : "Sign in / Account"}
              title={user ? `Logged in as ${user.fullName}` : "Account"}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" />
              </svg>
            </Link>

            <button
              type="button"
              className="icon-btn"
              onClick={handleWishlistClick}
              aria-label="Wishlist"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />
              </svg>
              {wish.length > 0 && <span className="badge">{wish.length}</span>}
            </button>

            <button
              type="button"
              className="icon-btn"
              onClick={openCart}
              aria-label="Open bag"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 8h14l-1.2 12H6.2L5 8Z" />
                <path d="M9 8V6a3 3 0 0 1 6 0v2" />
              </svg>
              {cartTotals.count > 0 && <span className="badge">{cartTotals.count}</span>}
            </button>

            <button
              type="button"
              className="icon-btn menu-btn"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Menu"
              aria-expanded={isMobileMenuOpen}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            </button>
          </div>
        </div>

        {/* Desktop Mega Menu Dropdown */}
        {activeDropdown && (
          <div
            className="mega-menu"
            style={{
              position: "absolute",
              top: "70px",
              left: 0,
              right: 0,
              background: "#fff",
              borderBottom: "2px solid var(--line)",
              boxShadow: "0 12px 32px rgba(22, 33, 61, 0.12)",
              zIndex: 49,
            }}
            onMouseEnter={() => setActiveDropdown(activeDropdown)}
            onMouseLeave={() => setActiveDropdown(null)}
          >
            <div className="wrap" style={{ padding: "28px var(--gut)" }}>
              {activeDropdown === "men" && (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: "24px" }}>
                  <div>
                    <h3 style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--muted)", margin: "0 0 12px" }}>
                      Men&apos;s Shoes
                    </h3>
                    <Link href="/c/men" onClick={closeMenus} style={{ display: "block", fontWeight: 700, fontSize: "16px", color: "var(--ink)", marginBottom: "8px" }}>
                      All Men&apos;s Footwear →
                    </Link>
                    <p style={{ fontSize: "13px", color: "var(--muted)", margin: 0 }}>
                      Handcrafted formals, authenticated sneakers, daily runners.
                    </p>
                  </div>
                  <div>
                    <Link href="/c/men/sneakers" onClick={closeMenus} style={{ fontWeight: 600, fontSize: "15px" }}>
                      Sneakers & High-Tops
                    </Link>
                    <p style={{ fontSize: "12px", color: "var(--muted)", margin: "4px 0 0" }}>Nike, Puma, Converse</p>
                  </div>
                  <div>
                    <Link href="/c/men/formal" onClick={closeMenus} style={{ fontWeight: 600, fontSize: "15px" }}>
                      Formal & Derbies
                    </Link>
                    <p style={{ fontSize: "12px", color: "var(--muted)", margin: "4px 0 0" }}>Agra Leather Co. Oxfords & Brogues</p>
                  </div>
                  <div>
                    <Link href="/c/men/sports" onClick={closeMenus} style={{ fontWeight: 600, fontSize: "15px" }}>
                      Running & Gym
                    </Link>
                    <p style={{ fontSize: "12px", color: "var(--muted)", margin: "4px 0 0" }}>Road Runner, Cloud Trainer</p>
                  </div>
                  <div>
                    <Link href="/c/men/casual" onClick={closeMenus} style={{ fontWeight: 600, fontSize: "15px" }}>
                      Casual & Loafers
                    </Link>
                    <p style={{ fontSize: "12px", color: "var(--muted)", margin: "4px 0 0" }}>Penny loafers & suede lows</p>
                  </div>
                  <div>
                    <Link href="/c/men/sandals" onClick={closeMenus} style={{ fontWeight: 600, fontSize: "15px" }}>
                      Sandals & Kolhapuris
                    </Link>
                    <p style={{ fontSize: "12px", color: "var(--muted)", margin: "4px 0 0" }}>Authentic Kolhapur leather & slides</p>
                  </div>
                </div>
              )}

              {activeDropdown === "women" && (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: "24px" }}>
                  <div>
                    <h3 style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--muted)", margin: "0 0 12px" }}>
                      Women&apos;s Shoes
                    </h3>
                    <Link href="/c/women" onClick={closeMenus} style={{ display: "block", fontWeight: 700, fontSize: "16px", color: "var(--ink)", marginBottom: "8px" }}>
                      All Women&apos;s Footwear →
                    </Link>
                    <p style={{ fontSize: "13px", color: "var(--muted)", margin: 0 }}>
                      Engineered lightweight trainers, chic retro platforms & soft loafers.
                    </p>
                  </div>
                  <div>
                    <Link href="/c/women/sneakers" onClick={closeMenus} style={{ fontWeight: 600, fontSize: "15px" }}>
                      Sneakers & Platforms
                    </Link>
                    <p style={{ fontSize: "12px", color: "var(--muted)", margin: "4px 0 0" }}>Court Bliss, Puma Suede Platform</p>
                  </div>
                  <div>
                    <Link href="/c/women/sports" onClick={closeMenus} style={{ fontWeight: 600, fontSize: "15px" }}>
                      Running & Gym Trainers
                    </Link>
                    <p style={{ fontSize: "12px", color: "var(--muted)", margin: "4px 0 0" }}>Adidas Swift Run Cloud</p>
                  </div>
                  <div>
                    <Link href="/c/women/casual" onClick={closeMenus} style={{ fontWeight: 600, fontSize: "15px" }}>
                      Loafers & Walking Shoes
                    </Link>
                    <p style={{ fontSize: "12px", color: "var(--muted)", margin: "4px 0 0" }}>Soft Stride Moccasins</p>
                  </div>
                  <div>
                    <Link href="/c/women/sandals" onClick={closeMenus} style={{ fontWeight: 600, fontSize: "15px" }}>
                      Artisan Sandals & Slides
                    </Link>
                    <p style={{ fontSize: "12px", color: "var(--muted)", margin: "4px 0 0" }}>T-Strap Kolhapuri & Aqua slides</p>
                  </div>
                </div>
              )}

              {activeDropdown === "kids" && (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: "24px" }}>
                  <div>
                    <h3 style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--muted)", margin: "0 0 12px" }}>
                      Kids&apos; Collection
                    </h3>
                    <Link href="/c/kids" onClick={closeMenus} style={{ display: "block", fontWeight: 700, fontSize: "16px", color: "var(--ink)", marginBottom: "8px" }}>
                      All Kids&apos; Shoes →
                    </Link>
                    <p style={{ fontSize: "13px", color: "var(--muted)", margin: 0 }}>
                      Junior UK sizes 1 to 5 with velcro closures & playground durability.
                    </p>
                  </div>
                  <div>
                    <Link href="/c/kids/sports" onClick={closeMenus} style={{ fontWeight: 600, fontSize: "15px" }}>
                      Running & Play Trainers
                    </Link>
                    <p style={{ fontSize: "12px", color: "var(--muted)", margin: "4px 0 0" }}>Nike Star Runner Jr. Velcro</p>
                  </div>
                  <div>
                    <Link href="/c/kids/sneakers" onClick={closeMenus} style={{ fontWeight: 600, fontSize: "15px" }}>
                      Everyday Sneakers
                    </Link>
                    <p style={{ fontSize: "12px", color: "var(--muted)", margin: "4px 0 0" }}>Adidas Campus Jr. & Converse Low</p>
                  </div>
                  <div>
                    <Link href="/c/kids/formal" onClick={closeMenus} style={{ fontWeight: 600, fontSize: "15px" }}>
                      School Uniform Shoes
                    </Link>
                    <p style={{ fontSize: "12px", color: "var(--muted)", margin: "4px 0 0" }}>Agra Leather Co. Junior Oxfords</p>
                  </div>
                  <div>
                    <Link href="/c/kids/sandals" onClick={closeMenus} style={{ fontWeight: 600, fontSize: "15px" }}>
                      Waterproof Slides
                    </Link>
                    <p style={{ fontSize: "12px", color: "var(--muted)", margin: "4px 0 0" }}>Junior Aqua cushioned slides</p>
                  </div>
                </div>
              )}

              {activeDropdown === "brands" && (
                <div>
                  <h3 style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--muted)", margin: "0 0 16px" }}>
                    Shop by Brand
                  </h3>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "16px" }}>
                    {[
                      { name: "Nike", slug: "nike", tag: "Running, Dunks & Court Classics" },
                      { name: "Adidas", slug: "adidas", tag: "Originals, Boost & Swift Run" },
                      { name: "Puma", slug: "puma", tag: "Retro Suede & Chunky Platforms" },
                      { name: "Converse", slug: "converse", tag: "All Star Chuck Taylor & High-Tops" },
                      { name: "Agra Leather Co.", slug: "agra-leather-co", tag: "Handcrafted Formal Oxfords & Brogues" },
                      { name: "Kolhapur Craft", slug: "kolhapur-craft", tag: "Authentic Vegetable-Tanned Sandals" },
                      { name: "Xtreme Originals", slug: "xtreme-originals", tag: "Everyday Slides & Slip-on Loafers" },
                    ].map((b) => (
                      <Link
                        key={b.slug}
                        href={`/b/${b.slug}`}
                        onClick={closeMenus}
                        style={{
                          padding: "12px 16px",
                          borderRadius: "12px",
                          border: "1px solid var(--line)",
                          textDecoration: "none",
                        }}
                      >
                        <b style={{ fontSize: "16px", display: "block", color: "var(--ink)" }}>{b.name}</b>
                        <small style={{ color: "var(--muted)", fontSize: "12px" }}>{b.tag}</small>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </header>
    </div>
  );
}
