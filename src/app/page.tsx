"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  PRODUCTS,
  AISLES,
  SHOP_INFO,
  getImageUrl,
  formatINR,
} from "@/data/mock-products";
import { useStore } from "@/context/StoreContext";
import { HeroSection } from "@/components/store/HeroSection";

export default function HomePage() {
  const { toggleWish, isWishlisted } = useStore();
  const [selectedGender, setSelectedGender] = useState<string>("All");
  const [selectedCat, setSelectedCat] = useState("All");
  const [selectedBrand, setSelectedBrand] = useState("All");
  const [sortBy, setSortBy] = useState("featured");

  // Countdown to Dec 7, 2026
  const [timeLeft, setTimeLeft] = useState({ days: 8, hours: 14, mins: 32, secs: 10 });

  useEffect(() => {
    const saleEnd = new Date("2026-12-07T23:59:59+05:30").getTime();
    const interval = setInterval(() => {
      const now = new Date().getTime();
      const diff = Math.max(0, saleEnd - now);
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / 1000 / 60) % 60);
      const secs = Math.floor((diff / 1000) % 60);
      setTimeLeft({ days, hours, mins, secs });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Shop Open/Closed calculation (IST)
  const shopStatus = useMemo(() => {
    const now = new Date();
    const istOffset = 5.5 * 60 * 60 * 1000;
    const istTime = new Date(now.getTime() + istOffset + now.getTimezoneOffset() * 60 * 1000);
    const day = istTime.getDay();
    const hour = istTime.getHours();
    const minute = istTime.getMinutes();
    const totalMinutes = hour * 60 + minute;

    if (day === 0) {
      const isOpen = totalMinutes >= 11 * 60 && totalMinutes < 20 * 60;
      return {
        isOpen,
        text: isOpen ? "Open now, closes 8:00 pm" : "Closed now (Opens Sun 11:00 am)",
      };
    } else {
      const isOpen = totalMinutes >= 10 * 60 + 30 && totalMinutes < 21 * 60 + 30;
      return {
        isOpen,
        text: isOpen ? "Open now, closes 9:30 pm" : "Closed now (Opens 10:30 am)",
      };
    }
  }, []);

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    let list = PRODUCTS.filter((p) => {
      // Gender filter
      if (selectedGender !== "All") {
        const gKey = selectedGender.toLowerCase();
        if (gKey === "men" && p.gender !== "men" && p.gender !== "unisex") return false;
        if (gKey === "women" && p.gender !== "women" && p.gender !== "unisex") return false;
        if (gKey === "kids" && p.gender !== "kids") return false;
      }

      // Category filter
      const matchCat =
        selectedCat === "All" ||
        (selectedCat === "Sale" ? p.off >= 20 : p.cat === selectedCat);

      // Brand filter
      const matchBrand = selectedBrand === "All" || p.brand === selectedBrand;

      return matchCat && matchBrand;
    });

    if (sortBy === "low") {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (sortBy === "high") {
      list = [...list].sort((a, b) => b.price - a.price);
    } else if (sortBy === "off") {
      list = [...list].sort((a, b) => b.off - a.off);
    } else if (sortBy === "new") {
      list = [...list].sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0) || a.order - b.order);
    } else {
      list = [...list].sort((a, b) => a.order - b.order);
    }

    return list;
  }, [selectedGender, selectedCat, selectedBrand, sortBy]);

  const allBrands = useMemo(() => {
    return Array.from(new Set(PRODUCTS.map((p) => p.brand)));
  }, []);

  const scrollToShelf = () => {
    const el = document.getElementById("shelf");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      {/* Hero Section */}
      <HeroSection />

      {/* Browse by Gender / Department Section */}
      <section id="brands" className="wrap sec" style={{ paddingTop: "clamp(32px, 4vw, 56px)" }}>
        <div className="sec-head">
          <h2>Shop by Department</h2>
          <p>Browse shoes tailored for men, women, and kids with direct department URLs.</p>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "20px",
          }}
        >
          <Link
            href="/c/men"
            style={{
              background: "var(--ink)",
              color: "#fff",
              borderRadius: "20px",
              padding: "32px 24px",
              textDecoration: "none",
              position: "relative",
              overflow: "hidden",
              transition: "transform 0.2s ease",
            }}
          >
            <span style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--kraft-l)" }}>
              Men&apos;s Collection
            </span>
            <h3 className="display" style={{ fontSize: "36px", margin: "8px 0 6px" }}>
              Men →
            </h3>
            <p style={{ margin: 0, fontSize: "14px", color: "var(--tissue)", opacity: 0.85 }}>
              Handcrafted derbies, brogues, running trainers, court sneakers & Kolhapuris.
            </p>
          </Link>

          <Link
            href="/c/women"
            style={{
              background: "var(--ink-2)",
              color: "#fff",
              borderRadius: "20px",
              padding: "32px 24px",
              textDecoration: "none",
              position: "relative",
              overflow: "hidden",
              transition: "transform 0.2s ease",
            }}
          >
            <span style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--kraft-l)" }}>
              Women&apos;s Collection
            </span>
            <h3 className="display" style={{ fontSize: "36px", margin: "8px 0 6px" }}>
              Women →
            </h3>
            <p style={{ margin: 0, fontSize: "14px", color: "var(--tissue)", opacity: 0.85 }}>
              Court bliss sneakers, cloud trainers, soft loafers & artisan strap slides.
            </p>
          </Link>

          <Link
            href="/c/kids"
            style={{
              background: "var(--kraft-dd)",
              color: "#fff",
              borderRadius: "20px",
              padding: "32px 24px",
              textDecoration: "none",
              position: "relative",
              overflow: "hidden",
              transition: "transform 0.2s ease",
            }}
          >
            <span style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--tissue)" }}>
              Junior Collection
            </span>
            <h3 className="display" style={{ fontSize: "36px", margin: "8px 0 6px" }}>
              Kids →
            </h3>
            <p style={{ margin: 0, fontSize: "14px", color: "var(--tissue)", opacity: 0.85 }}>
              Star runner velcro sneakers, school oxfords & junior waterproof slides.
            </p>
          </Link>
        </div>
      </section>

      {/* Aisles Section */}
      <section
        className="wrap sec"
        aria-labelledby="aisleT"
        style={{ paddingTop: "clamp(24px, 3vw, 40px)" }}
      >
        <div className="sec-head">
          <h2 id="aisleT">Walk the aisles</h2>
          <p>Every pair in the shop, sorted the way you&apos;d find them on our shelves.</p>
        </div>
        <div className="aisles">
          {AISLES.map((a) => {
            const count = PRODUCTS.filter((p) => p.cat === a.k).length;
            return (
              <button
                key={a.k}
                type="button"
                className="aisle"
                onClick={() => {
                  setSelectedCat(a.k);
                  scrollToShelf();
                }}
              >
                <span className="a-name">{a.k}</span>
                <span className="a-note">{a.note}</span>
                <span className="a-count">{count} styles</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Shelf Section */}
      <section className="shelf sec" id="shelf" aria-labelledby="shelfT">
        <div className="wrap">
          <div className="sec-head">
            <h2 id="shelfT">On the shelves</h2>
            <p>
              Prices include GST. Browse below or visit dedicated{" "}
              <Link href="/c/men" style={{ textDecoration: "underline", fontWeight: 600 }}>
                Men
              </Link>
              ,{" "}
              <Link href="/c/women" style={{ textDecoration: "underline", fontWeight: 600 }}>
                Women
              </Link>
              , and{" "}
              <Link href="/c/kids" style={{ textDecoration: "underline", fontWeight: 600 }}>
                Kids
              </Link>{" "}
              department pages.
            </p>
          </div>

          <div className="filters">
            {/* Gender filter pills */}
            <div
              style={{
                display: "flex",
                gap: "8px",
                width: "100%",
                paddingBottom: "8px",
                borderBottom: "1px solid var(--line)",
                marginBottom: "12px",
              }}
            >
              <span style={{ fontSize: "13px", fontWeight: 700, alignSelf: "center", color: "var(--muted)" }}>
                Department:
              </span>
              {["All", "Men", "Women", "Kids"].map((g) => (
                <button
                  key={g}
                  type="button"
                  className="chip"
                  aria-pressed={selectedGender === g}
                  onClick={() => setSelectedGender(g)}
                  style={{ fontWeight: selectedGender === g ? 800 : 500 }}
                >
                  {g === "All" ? "All Departments" : g}
                </button>
              ))}
            </div>

            <div className="chips" role="group" aria-label="Category">
              {["All", "Sneakers", "Sports", "Casual", "Formal", "Sandals", "Sale"].map((c) => (
                <button
                  key={c}
                  type="button"
                  className="chip"
                  aria-pressed={selectedCat === c}
                  onClick={() => setSelectedCat(c)}
                >
                  {c === "Sale" ? "On sale" : c}
                </button>
              ))}
            </div>

            <div className="selects">
              <label className="sr" htmlFor="brandSel">
                Brand
              </label>
              <select
                className="select"
                id="brandSel"
                value={selectedBrand}
                onChange={(e) => setSelectedBrand(e.target.value)}
              >
                <option value="All">All brands</option>
                {allBrands.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>

              <label className="sr" htmlFor="sortSel">
                Sort by
              </label>
              <select
                className="select"
                id="sortSel"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="featured">Featured</option>
                <option value="new">Newest</option>
                <option value="low">Price: low to high</option>
                <option value="high">Price: high to low</option>
                <option value="off">Biggest discount</option>
              </select>
            </div>
          </div>

          <p className="result-count" aria-live="polite">
            {filteredProducts.length} {filteredProducts.length === 1 ? "style" : "styles"}
            {selectedGender !== "All" ? ` for ${selectedGender}` : ""}
            {selectedCat !== "All"
              ? ` in ${selectedCat === "Sale" ? "the sale" : selectedCat.toLowerCase()}`
              : ""}
            {selectedBrand !== "All" ? ` from ${selectedBrand}` : ""}
          </p>

          <div className="grid">
            {filteredProducts.map((p) => {
              const isSaved = isWishlisted(p.slug);
              return (
                <article key={p.slug} className="card">
                  <Link
                    href={`/p/${p.slug}`}
                    aria-label={`${p.name} by ${p.brand}, ${formatINR(p.price)}`}
                  >
                    <div className="card-stage">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={getImageUrl(p.colors[0].imgs[0], 520)}
                        alt={`${p.name} in ${p.colors[0].n}`}
                        loading="lazy"
                      />
                    </div>
                    <div className="card-body">
                      <p className="card-brand">{p.brand} • <span style={{ textTransform: "capitalize" }}>{p.gender}</span></p>
                      <h3>{p.name}</h3>
                      <p className="price">
                        <b>{formatINR(p.price)}</b>
                        {p.mrp > p.price && <s>{formatINR(p.mrp)}</s>}
                      </p>
                      <div className="dots" aria-label={`${p.colors.length} colours`}>
                        {p.colors.map((c) => (
                          <span
                            key={c.n}
                            className="dot"
                            style={{ background: c.hex }}
                            title={c.n}
                          />
                        ))}
                      </div>
                    </div>
                  </Link>
                  {p.off >= 15 && <span className="disc">{p.off}% off</span>}
                  {p.isNew && <span className="newtag">New</span>}
                  <button
                    type="button"
                    className="wish"
                    aria-pressed={isSaved}
                    onClick={() => toggleWish(p.slug)}
                    aria-label={`Save ${p.name} to wishlist`}
                  >
                    <svg viewBox="0 0 24 24" fill={isSaved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
                      <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />
                    </svg>
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Season Sale Countdown Band */}
      <section className="sale-band" aria-labelledby="saleT">
        <div className="wrap sale-inner">
          <div>
            <h2 id="saleT">Season sale</h2>
            <p>Up to 25% off running shoes, brogues and loafers. Ends Monday 7 December at midnight.</p>
            <div className="countdown" aria-label="Time left in the sale">
              <div>
                <b>{String(timeLeft.days).padStart(2, "0")}</b>
                <small>days</small>
              </div>
              <div>
                <b>{String(timeLeft.hours).padStart(2, "0")}</b>
                <small>hours</small>
              </div>
              <div>
                <b>{String(timeLeft.mins).padStart(2, "0")}</b>
                <small>mins</small>
              </div>
              <div>
                <b>{String(timeLeft.secs).padStart(2, "0")}</b>
                <small>secs</small>
              </div>
            </div>
            <Link href="/sale" className="btn">
              Shop the sale →
            </Link>
          </div>
          <div className="sale-shoes" aria-hidden="true">
            <div className="s1 photo-card">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={getImageUrl(PRODUCTS[0].colors[0].imgs[0], 700)}
                alt="Sale shoe 1"
              />
            </div>
            <div className="s2 photo-card">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={getImageUrl(PRODUCTS[13].colors[1].imgs[0], 700)}
                alt="Sale shoe 2"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Visit Store Section */}
      <section className="visit" id="store" aria-labelledby="storeT">
        <div className="wrap visit-grid">
          <div className="visit-copy">
            <p className="hx-kicker">Our shop in Kanpur</p>
            <h2 id="storeT">Come try them on in Lal Bangla</h2>
            <p className="visit-lede">
              Every pair on this site is on our shelves. Walk in, try a few sizes, and walk out in
              the right pair. Same prices in the shop and online.
            </p>
            <div className="visit-info">
              <div>
                <h3>Address</h3>
                <address>
                  {SHOP_INFO.name}
                  <br />
                  {SHOP_INFO.street}
                  <br />
                  {SHOP_INFO.area}, {SHOP_INFO.city}
                  <br />
                  {SHOP_INFO.state} {SHOP_INFO.pin}
                </address>
              </div>
              <div>
                <h3>
                  Opening hours{" "}
                  <span className={`open-now ${shopStatus.isOpen ? "is-open" : ""}`}>
                    {shopStatus.text}
                  </span>
                </h3>
                <ul className="visit-hours">
                  {SHOP_INFO.hours.map((h) => (
                    <li key={h.day} className={h.isWeekday ? "today" : ""}>
                      <span>{h.day}</span>
                      <b>
                        {h.open} – {h.close}
                      </b>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="visit-ctas">
              <a
                className="btn light"
                href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
                  SHOP_INFO.mapsQuery
                )}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Get directions
              </a>
              <a
                className="btn line"
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  SHOP_INFO.mapsQuery
                )}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open in Google Maps
              </a>
              <a
                className="btn line"
                href={`https://wa.me/91${SHOP_INFO.phone}?text=${encodeURIComponent(
                  "Hi Xtreme Shoes, is this pair available in my size?"
                )}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                WhatsApp us
              </a>
            </div>
          </div>
          <div className="visit-media">
            <div className="map-frame">
              <iframe
                title="Map showing Xtreme Shoes in Lal Bangla, Kanpur"
                src={`https://maps.google.com/maps?q=${encodeURIComponent(
                  SHOP_INFO.mapsQuery
                )}&z=16&output=embed`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
              <a
                className="map-pin-card"
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  SHOP_INFO.mapsQuery
                )}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <b>{SHOP_INFO.name}</b>
                <span>
                  {SHOP_INFO.area}, {SHOP_INFO.city}
                </span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Value Promises Section */}
      <section className="wrap sec promises-row" id="promises" aria-label="Why buy from Xtreme">
        <div className="promise">
          <div className="ico">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3" />
              <path d="M18 3v4h-4M6 21v-4h4" />
            </svg>
          </div>
          <div>
            <h3>Wrong size? Swap it.</h3>
            <p>Exchange any unworn pair within 7 days of delivery. We pick it up from your door.</p>
          </div>
        </div>
        <div className="promise">
          <div className="ico">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="6" width="18" height="12" rx="2" />
              <circle cx="12" cy="12" r="2.5" />
            </svg>
          </div>
          <div>
            <h3>Pay when it arrives</h3>
            <p>Cash on delivery on orders up to ₹5,000, or pay by UPI, card or netbanking.</p>
          </div>
        </div>
        <div className="promise">
          <div className="ico">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7l8-4Z" />
              <path d="m8.5 12 2.5 2.5 4.5-5" />
            </svg>
          </div>
          <div>
            <h3>Genuine, sealed boxes</h3>
            <p>Branded pairs come from authorised distributors, in the original box with the tag on.</p>
          </div>
        </div>
      </section>
    </>
  );
}
